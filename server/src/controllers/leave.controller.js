import { prisma } from '../lib/prisma.js';
import { findApplicablePolicy, getEffectiveApproverIds } from '../lib/workflow.js';
/**
 * 獲取所有「待我審核」的假單 (含身為代理人的權限)
 */
export const getPendingLeaves = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userRole = req.user.role;
        // 1. 找出所有 PENDING 的假單
        const allPending = await prisma.leaveRequest.findMany({
            where: { status: 'PENDING' },
            include: {
                user: { select: { name: true, email: true } },
                policy: { include: { stages: true } }
            }
        }); // 用 any[] 避開 Prisma 類型生成延遲的剩餘問題
        // 2. 過濾出當前使用者有權限審核的
        const myPending = [];
        for (const leave of allPending) {
            // 若無策略，預設僅 ADMIN 可見
            if (!leave.policy) {
                if (userRole === 'ADMIN')
                    myPending.push(leave);
                continue;
            }
            const currentStage = leave.policy.stages.find(s => s.sequence === leave.currentStageSequence);
            if (!currentStage)
                continue;
            const allowedApprovers = await getEffectiveApproverIds(currentStage.approverUserId, currentStage.approverRole);
            if (allowedApprovers.includes(userId)) {
                myPending.push(leave);
            }
        }
        res.status(200).json(myPending);
    }
    catch (error) {
        console.error('Fetch Pending Leaves Error:', error);
        res.status(500).json({ error: 'Failed to fetch pending requests' });
    }
};
/**
 * 審核假單 (支援多級簽核流轉)
 */
export const approveLeave = async (req, res) => {
    try {
        const { leaveId, status, comment } = req.body;
        const userId = req.user.userId;
        const leave = await prisma.leaveRequest.findUnique({
            where: { id: leaveId },
            include: { policy: { include: { stages: true } } }
        });
        if (!leave) {
            res.status(404).json({ error: 'Request not found' });
            return;
        }
        // 1. 權限檢查
        let canApprove = false;
        if (!leave.policy) {
            canApprove = req.user?.role === 'ADMIN';
        }
        else {
            const currentStage = leave.policy.stages.find(s => s.sequence === leave.currentStageSequence);
            if (currentStage) {
                const allowed = await getEffectiveApproverIds(currentStage.approverUserId, currentStage.approverRole);
                canApprove = allowed.includes(userId);
            }
        }
        if (!canApprove) {
            res.status(403).json({ error: 'You are not authorized to approve this request at this stage' });
            return;
        }
        if (status === 'REJECTED') {
            await prisma.leaveRequest.update({ where: { id: leaveId }, data: { status: 'REJECTED' } });
        }
        else if (status === 'APPROVED') {
            const nextStage = leave.policy?.stages.find(s => s.sequence === leave.currentStageSequence + 1);
            if (nextStage) {
                // 流轉到下一關
                await prisma.leaveRequest.update({
                    where: { id: leaveId },
                    data: { currentStageSequence: leave.currentStageSequence + 1 }
                });
            }
            else {
                // 最後一關通過，正式核准
                await prisma.leaveRequest.update({ where: { id: leaveId }, data: { status: 'APPROVED' } });
            }
        }
        // 2. 紀錄審核日誌
        await prisma.approvalLog.create({
            data: {
                leaveRequestId: leaveId,
                approverId: userId,
                status: status,
                comment: comment || `Processed at stage ${leave.currentStageSequence}`
            }
        });
        res.status(200).json({ message: `Leave ${status.toLowerCase()} process completed` });
    }
    catch (error) {
        console.error('Approve Leave Error:', error);
        res.status(500).json({ error: 'Approval process failed' });
    }
};
/**
 * 提交請假申請 (Create Leave Request)
 */
export const createLeaveRequest = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { type, startDate, endDate, reason } = req.body;
        if (!type || !startDate || !endDate) {
            res.status(400).json({ error: 'Missing required fields / 缺少必要欄位' });
            return;
        }
        // 尋找適用於「請假」的多級審核策略
        const policy = await findApplicablePolicy('LEAVE');
        const leaveRequest = await prisma.leaveRequest.create({
            data: {
                userId,
                type,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                reason,
                status: 'PENDING',
                policyId: policy?.id || null, // 關聯對應策略
                currentStageSequence: 1 // 從第一階開始簽核
            },
        });
        res.status(201).json({
            message: 'Leave request submitted successfully / 請假申請已提交',
            data: leaveRequest,
        });
    }
    catch (error) {
        console.error('Create Leave Request Error:', error);
        res.status(500).json({ error: 'Internal server error / 伺服器內部錯誤' });
    }
};
/**
 * 獲取我的請假歷史
 */
export const getMyLeaveRequests = async (req, res) => {
    try {
        const userId = req.user.userId;
        const requests = await prisma.leaveRequest.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json(requests);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error / 讀取記錄失敗' });
    }
};
//# sourceMappingURL=leave.controller.js.map