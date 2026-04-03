import type { Response } from 'express';
import { prisma } from '../lib/prisma.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { findApplicablePolicy, getEffectiveApproverIds } from '../lib/workflow.js';

/**
 * 根據年資計算特休天數 (簡化版：參考台灣勞基法)
 */
function calculateAnnualLeave(seniorityYears: number): number {
  if (seniorityYears < 0.5) return 0;
  if (seniorityYears < 1) return 3;
  if (seniorityYears < 2) return 7;
  if (seniorityYears < 3) return 10;
  if (seniorityYears < 5) return 14;
  if (seniorityYears < 10) return 15;
  return Math.min(30, 15 + Math.floor(seniorityYears - 9));
}

export const getLeaveBalances = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const seniority = Number(user.seniority) || 0;
    const quotaDays = calculateAnnualLeave(seniority);
    const totalAnnualHours = quotaDays * 8;

    const ots = await prisma.overtimeRequest.findMany({
      where: { userId, status: 'APPROVED' }
    });
    
    const earnedCompensatory = (ots || []).reduce((acc: number, ot: any) => {
      const isComp = ot.convertTo === 'COMPENSATORY_LEAVE' || !ot.convertTo; 
      return isComp ? acc + (Number(ot.hours) || 0) : acc;
    }, 0);

    const leaves = await prisma.leaveRequest.findMany({
      where: { userId, status: 'APPROVED' }
    });

    let usedAnnual = 0;
    let usedComp = 0;

    (leaves || []).forEach((l: any) => {
      const start = l.startDate ? new Date(l.startDate) : null;
      const end = l.endDate ? new Date(l.endDate) : null;
      if (start && end && !isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const hours = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) * 8;
        if (l.type === 'ANNUAL') usedAnnual += hours;
        if (l.type === 'COMPENSATORY') usedComp += hours;
      }
    });

    res.status(200).json({
      annualLeave: { totalHours: totalAnnualHours, usedHours: usedAnnual, remainingHours: Math.max(0, totalAnnualHours - usedAnnual) },
      compensatoryLeave: { earnedHours: earnedCompensatory, usedHours: usedComp, remainingHours: Math.max(0, earnedCompensatory - usedComp) }
    });
  } catch (error: any) {
    res.status(200).json({ annualLeave: { totalHours: 0, usedHours: 0, remainingHours: 0 }, compensatoryLeave: { earnedHours: 0, usedHours: 0, remainingHours: 0 } });
  }
};

export const getPendingOvertime = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const allPending = await prisma.overtimeRequest.findMany({
      where: { status: 'PENDING' },
      include: { user: { select: { name: true, email: true } }, policy: { include: { stages: true } } }
    }) as any[];

    const myPending = [];
    for (const ot of allPending) {
        // 管理員 (ADMIN) 可直接檢視所有待辦單據
        if (req.user?.role === 'ADMIN') {
            myPending.push(ot);
            continue;
        }

        // 若無策略，則跳過 (非 ADMIN 預設不可見無策略單據)
        if (!ot.policy) {
            continue;
        }

        const currentStage = (ot.policy.stages as any[]).find(s => s.sequence === ot.currentStageSequence);
        if (currentStage) {
            const allowed = await getEffectiveApproverIds(currentStage.approverUserId, currentStage.approverRole);
            if (allowed.includes(userId)) myPending.push(ot);
        }
    }
    res.status(200).json(myPending);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
};

export const approveOvertime = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { otId, status, comment } = req.body;
    const userId = req.user!.userId;

    const ot = await prisma.overtimeRequest.findUnique({
      where: { id: otId },
      include: { policy: { include: { stages: true } } }
    }) as any;

    if (!ot) return res.status(404).json({ error: 'Not found' }) as any;

    let canApprove = false;
    if (req.user?.role === 'ADMIN') {
        canApprove = true;
    } else if (!ot.policy) {
        canApprove = false; // 非管理員且無策略則不可核准
    } else {
        const stage = (ot.policy.stages as any[]).find(s => s.sequence === ot.currentStageSequence);
        if (stage) {
            const allowed = await getEffectiveApproverIds(stage.approverUserId, stage.approverRole);
            canApprove = allowed.includes(userId);
        }
    }

    if (!canApprove) return res.status(403).json({ error: 'Forbidden' }) as any;

    if (status === 'REJECTED') {
        await prisma.overtimeRequest.update({ where: { id: otId }, data: { status: 'REJECTED' } });
    } else {
        const next = (ot.policy?.stages as any[] || []).find(s => s.sequence === ot.currentStageSequence + 1);
        if (next) {
            await prisma.overtimeRequest.update({ where: { id: otId }, data: { currentStageSequence: ot.currentStageSequence + 1 } });
        } else {
            await prisma.overtimeRequest.update({ where: { id: otId }, data: { status: 'APPROVED' } });
        }
    }

    await prisma.approvalLog.create({
      data: { otRequestId: otId, approverId: userId, status: status, comment: comment || 'Processed' }
    });

    res.status(200).json({ message: 'Success' });
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
};

/**
 * 提交加班申請 (Create Overtime Request)
 */
export const createOvertimeRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { date, hours, reason, convertTo } = req.body;

    if (!date || !hours) {
      res.status(400).json({ error: 'Missing required fields / 缺少日期或時數' });
      return;
    }

    // 尋找「加班」適用的多級審核策略
    const policy = await findApplicablePolicy('OVERTIME');

    const otObj = await prisma.overtimeRequest.create({
      data: {
        userId,
        date: new Date(date),
        startTime: new Date(date), // 內部系統整合用 (簡化版)
        endTime: new Date(date),   // 內部系統整合用 (簡化版)
        hours: Number(hours),
        reason: reason || '',
        convertTo: convertTo === 'PAY' ? 'PAY' : 'COMPENSATORY_LEAVE', // 換錢或換補休
        status: 'PENDING',
        policyId: policy?.id || null, // 關聯加班政策
        currentStageSequence: 1 // 從第一階開始簽核
      },
    });

    res.status(201).json({ message: 'Overtime request submitted / 加班申請已提交', data: otObj });
  } catch (error) {
    console.error('Create OT Error:', error);
    res.status(500).json({ error: 'Internal server error / 加班申請提交失敗' });
  }
};

/**
 * 獲取個人加班申請紀錄 (Get My Overtime Requests)
 */
export const getMyOvertimeRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const history = await prisma.overtimeRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(history);
  } catch (error) {
    console.error('Get My OT Error:', error);
    res.status(500).json({ error: 'Failed to fetch overtime history / 獲取加班紀錄失敗' });
  }
};
