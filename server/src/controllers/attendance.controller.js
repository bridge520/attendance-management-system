import { prisma } from '../lib/prisma.js';
/**
 * 計算兩點之間的距離 (公尺) - Haversine 公式
 */
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // 地球半徑 (公尺)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
/**
 * 驗證 IP 是否符合允許的模式 (支援 * 通配符)
 */
function isIpAllowed(ip, patterns) {
    if (patterns.length === 0)
        return true; // 若未設定則不限制 (可視需求改為嚴格模式)
    return patterns.some(pattern => {
        const regex = new RegExp('^' + pattern.split('.').map(p => p === '*' ? '\\d+' : p).join('\\.') + '$');
        return regex.test(ip);
    });
}
export const clockIn = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { lat, lng } = req.body;
        const ip = req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown';
        // 1. IP 驗證 (非必填，若資料表有資料才強制執行)
        const allowedIps = await prisma.allowedIPRange.findMany();
        if (allowedIps.length > 0 && !isIpAllowed(ip, allowedIps.map(p => p.ipPattern))) {
            res.status(403).json({ error: 'IP Address not authorized for clock-in' });
            return;
        }
        // 2. 地理圍欄驗證 (Geofencing)
        const jobSites = await prisma.jobSite.findMany();
        let matchedSiteId = null;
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
        const attendance = await prisma.attendance.create({
            data: {
                userId,
                clockIn: new Date(),
                ipIn: ip,
                latIn: lat,
                lngIn: lng,
                jobSiteId: matchedSiteId
            }
        });
        res.status(200).json({ message: 'Clock-in successful / 簽到成功', data: attendance });
    }
    catch (error) {
        console.error('Clock-in Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
/**
 * 簽退邏輯 (Clock-out)
 * 驗證並更新最近一次未結案的簽到記錄
 */
export const clockOut = async (req, res) => {
    try {
        const userId = req.user.userId;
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
        // 更新簽退時間與地點資訊
        const attendance = await prisma.attendance.update({
            where: { id: activeAttendance.id },
            data: { clockOut: new Date(), ipOut: ip, latOut: lat, lngOut: lng }
        });
        res.status(200).json({ message: 'Clock-out successful / 簽退成功', data: attendance });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error / 伺服器內部錯誤' });
    }
};
/**
 * 獲取個人出勤歷史
 */
export const getMyAttendance = async (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance history / 無法獲取出勤歷史' });
    }
};
/**
 * 管理員補卡功能 (Manual Adjustment)
 */
export const manualAdjustAttendance = async (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({ error: 'Adjustment failed / 補卡失敗' });
    }
};
//# sourceMappingURL=attendance.controller.js.map