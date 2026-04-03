import type { Response } from 'express';
import { prisma } from '../lib/prisma.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';

/**
 * 計算兩點之間的距離 (公尺) - Haversine 公式
 */
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // 地球半徑 (公尺)
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * 驗證 IP 是否符合允許的模式 (支援 * 通配符)
 */
function isIpAllowed(ip: string, patterns: string[]): boolean {
  if (patterns.length === 0) return true; // 若未設定則不限制 (可視需求改為嚴格模式)
  return patterns.some(pattern => {
    const regex = new RegExp('^' + pattern.split('.').map(p => p === '*' ? '\\d+' : p).join('\\.') + '$');
    return regex.test(ip);
  });
}

/**
 * 上班打卡處理 (Clock-in)
 * 流程：身份驗證 -> IP 限制檢查 -> 地理圍欄 (GPS) 檢查 -> 遲到判定 -> 建立紀錄
 */
export const clockIn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { lat, lng } = req.body;
    // 獲取客戶端 IP，優先讀取代理伺服器傳送的 x-forwarded-for
    const ip = req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown';

    let enableIp = true;
    let enableGps = true;
    
    // 從資料庫讀取全域考勤配置
    const config = await prisma.systemConfig.findUnique({ where: { key: 'WORKING_HOURS' } });
    if (config) {
      const parsedConfig = JSON.parse(config.value);
      enableIp = parsedConfig.enableIp !== false;
      enableGps = parsedConfig.enableGps !== false;
    }

    // 1. IP 驗證 (非必填，若資料表有資料才強制執行)
    if (enableIp) {
      const allowedIps = await prisma.allowedIPRange.findMany();
      if (allowedIps.length > 0 && !isIpAllowed(ip, allowedIps.map(p => p.ipPattern))) {
        res.status(403).json({ error: 'IP Address not authorized for clock-in' });
        return;
      }
    }

    // 2. 地理圍欄驗證 (Geofencing)
    let matchedSiteId: string | null = null;
    if (enableGps) {
      const jobSites = await prisma.jobSite.findMany();
      if (jobSites.length > 0) {
        if (typeof lat !== 'number' || typeof lng !== 'number') {
          res.status(400).json({ error: 'GPS coordinates are required for verification' });
          return;
        }
        
        const nearestSite = jobSites.find(site => getDistance(lat, lng, site.latitude, site.longitude) <= site.radius);
        if (!nearestSite) {
          res.status(403).json({ error: 'You are not within an authorized JobSite perimeter' });
          return;
        }
        matchedSiteId = nearestSite.id;
      }
    }

    // 🕒 考勤狀態判定 (上班)
    let status: 'NORMAL_IN' | 'LATE' | 'ABNORMAL' = 'NORMAL_IN';
    const now = new Date();
    
    if (config) {
      const parsedConfig = JSON.parse(config.value); // e.g. { start: "09:00", end: "18:00", gracePeriodMinutes: 10 }
      const { start } = parsedConfig;
      const gracePeriod = parsedConfig.gracePeriodMinutes || 0;
      
      const [startH, startM] = start.split(':').map(Number);
      const startTime = new Date(now);
      startTime.setHours(startH, startM + gracePeriod, 0, 0); // 加入容錯時間 (gracePeriodMinutes)
      
      if (now > startTime) status = 'LATE';
    }

    const attendance = await prisma.attendance.create({
      data: { 
        userId, 
        clockIn: now, 
        ipIn: ip, 
        latIn: lat, 
        lngIn: lng, 
        jobSiteId: matchedSiteId,
        status
      }
    });

    res.status(200).json({ message: 'Clock-in successful / 簽到成功', data: attendance });
  } catch (error) {
    console.error('Clock-in Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * 簽退邏輯 (Clock-out)
 * 驗證並更新最近一次未結案的簽到紀錄
 */
export const clockOut = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { lat, lng } = req.body;
    const ip = req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown';

    // 尋找當前使用者最近一筆還沒簽退的紀錄
    const activeAttendance = await prisma.attendance.findFirst({
      where: { userId, clockOut: null },
      orderBy: { clockIn: 'desc' }
    });

    if (!activeAttendance) {
      res.status(400).json({ error: 'No active clock-in found / 找不到有效的簽到紀錄' });
      return;
    }

    // 🕒 考勤狀態判定 (下班)
    let status = activeAttendance.status; // 繼承簽到狀態，可再組合或記錄到新欄位。這裡簡單處理：如果是遲到仍是遲到，若是準時則看下班
    const config = await prisma.systemConfig.findUnique({ where: { key: 'WORKING_HOURS' } });
    const now = new Date();

    if (config) {
      const { end } = JSON.parse(config.value);
      const [endH, endM] = end.split(':').map(Number);
      const endTime = new Date(now);
      endTime.setHours(endH, endM, 0, 0);
      
      // 比對當前時間與設定的下班時間
      if (now < endTime) {
        // 如果原本是 NORMAL_IN (準時上班) 但現在提早打卡，則變更為 EARLY_LEAVE (早退)
        if (status === 'NORMAL_IN') status = 'EARLY_LEAVE';
      } else {
        // 如果原本是正常上班且現在時間已過下班門檻，標記為 NORMAL_OUT (正常下班)
        if (status === 'NORMAL_IN') status = 'NORMAL_OUT';
      }
    }

    // 更新簽退時間與地點資訊
    const attendance = await prisma.attendance.update({
      where: { id: activeAttendance.id },
      data: { clockOut: now, ipOut: ip, latOut: lat, lngOut: lng, status }
    });

    res.status(200).json({ message: 'Clock-out successful / 簽退成功', data: attendance });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error / 伺服器內部錯誤' });
  }
};

/**
 * 獲取個人出勤歷史
 */
export const getMyAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized / 未授權' });
      return;
    }

    const records = await prisma.attendance.findMany({
      where: { userId },
      include: { jobSite: { select: { name: true } } },
      orderBy: { clockIn: 'desc' },
      take: 50
    });
    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attendance history / 無法獲取出勤歷史' });
  }
};

/**
 * 管理員補卡功能 (Manual Adjustment)
 */
export const manualAdjustAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId, clockIn, clockOut, jobSiteId } = req.body;
    
    // 嚴格檢查管理員權限
    if (req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Admin only / 僅限管理員操作' });
      return;
    }

    const attendance = await prisma.attendance.create({
      data: {
        userId,
        clockIn: new Date(clockIn),
        clockOut: clockOut ? new Date(clockOut) : null,
        isManual: true,
        ipIn: 'ADMIN_MANUAL',
        jobSiteId
      }
    });
    res.status(200).json({ message: 'Manual adjustment successful / 手動補卡成功', data: attendance });
  } catch (error) {
    res.status(500).json({ error: 'Adjustment failed / 補卡失敗' });
  }
};
