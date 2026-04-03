import type { Response } from 'express';
import { prisma } from '../lib/prisma.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';

/**
 * 查詢自己的補卡紀錄
 */
export const getMyMakeUpPunches = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const records = await prisma.makeUpRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: 'Failed to find records / 獲取補卡紀錄失敗' });
  }
};

/**
 * 送出補卡申請
 */
export const applyMakeUpPunch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { date, clockInTime, clockOutTime, reason } = req.body;

    if (!date || (!clockInTime && !clockOutTime) || !reason) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // 防呆：檢核當月補卡次數上限
    const targetDate = new Date(date);
    const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

    const config = await prisma.systemConfig.findUnique({ where: { key: 'MAX_MAKEUP_PUNCHES' } });
    if (config) {
      const { count: maxCount } = JSON.parse(config.value);
      
      const currentMonthRequests = await prisma.makeUpRequest.count({
        where: {
          userId,
          createdAt: { gte: startOfMonth, lte: endOfMonth },
          status: { in: ['PENDING', 'APPROVED'] }
        }
      });

      if (currentMonthRequests >= maxCount) {
        res.status(403).json({ error: '超過本月補卡上限，請改用請假處理不足工時 / Make-up punch limit exceeded' });
        return;
      }
    }

    // 建立補卡申請
    const request = await prisma.makeUpRequest.create({
      data: {
        userId,
        date: new Date(date),
        clockInTime: clockInTime ? new Date(clockInTime) : null,
        clockOutTime: clockOutTime ? new Date(clockOutTime) : null,
        reason,
      }
    });

    res.status(201).json({ message: '補卡申請已送出', data: request });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error / 伺服器內部錯誤' });
  }
};

/**
 * 取得待審核補卡 (Admin)
 */
export const getPendingMakeUpPunches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const records = await prisma.makeUpRequest.findMany({
      where: { status: 'PENDING' },
      include: { user: { select: { name: true, employeeNo: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * 審核補卡 (Admin)
 */
export const approveMakeUpPunch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const approverId = req.user!.userId;
    const { id } = req.params as { id: string };
    const { status, comment } = req.body;
    
    // 驗證傳入的狀態值是否合法
    if (typeof status !== 'string' || (status !== 'APPROVED' && status !== 'REJECTED')) {
      res.status(400).json({ error: 'Invalid status / 狀態無效' });
      return;
    }

    const castStatus = status as 'APPROVED' | 'REJECTED';
    const castComment = typeof comment === 'string' ? comment : null;

    const request = await prisma.makeUpRequest.findUnique({ where: { id } });
    if (!request || request.status !== 'PENDING') {
      res.status(404).json({ error: 'Request not found or already processed / 找不到申請單或已處理' });
      return;
    }

    // 使用事務 (Transaction) 確保狀態更新與考勤修正同步完成
    await prisma.$transaction(async (tx) => {
      // 1. 更新申請單狀態
      await tx.makeUpRequest.update({
        where: { id },
        data: { status: castStatus }
      });

      // 2. 寫入審核紀錄存查
      await tx.approvalLog.create({
        data: {
          makeUpRequestId: id,
          approverId,
          status: castStatus,
          comment: castComment
        }
      });

      // 3. 若核准，則修改或建立考勤紀錄
      if (status === 'APPROVED') {
        // Find existing record for the date
        const startOfDay = new Date(request.date);
        startOfDay.setHours(0,0,0,0);
        const endOfDay = new Date(request.date);
        endOfDay.setHours(23,59,59,999);

        let att = await tx.attendance.findFirst({
          where: {
            userId: request.userId,
            clockIn: { gte: startOfDay, lte: endOfDay }
          },
          orderBy: { clockIn: 'asc' }
        });

        const inTime = request.clockInTime || att?.clockIn || startOfDay;
        let finalStatus: any = 'NORMAL_IN'; // Needs proper status logic
        
        if (att) {
          await tx.attendance.update({
            where: { id: att.id },
            data: {
              clockIn: request.clockInTime || att.clockIn,
              clockOut: request.clockOutTime || att.clockOut,
              isManual: true,
              status: finalStatus
            }
          });
        } else {
          await tx.attendance.create({
            data: {
              userId: request.userId,
              clockIn: inTime,
              clockOut: request.clockOutTime,
              isManual: true,
              status: finalStatus
            }
          });
        }
      }
    });

    res.json({ message: 'Processed', status });
  } catch (error) {
    res.status(500).json({ error: 'Internal error' });
  }
};
