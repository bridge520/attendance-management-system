import { prisma } from '../lib/prisma.js';
/**
 * 指派代理人 (Assign Proxy)
 * 允許使用者在特定時間區間內，將其權限授權給他人。
 */
export const assignProxy = async (req, res) => {
    try {
        const originalUserId = req.user.userId;
        const { proxyUserId, startDate, endDate } = req.body;
        if (!proxyUserId || !startDate || !endDate) {
            res.status(400).json({ error: 'Missing required fields / 缺少必要欄位' });
            return;
        }
        // 防呆：不可指定自己為自己的代理人
        if (originalUserId === proxyUserId) {
            res.status(400).json({ error: 'Cannot assign proxy to yourself / 不可設定自己為代理人' });
            return;
        }
        const proxy = await prisma.userProxy.create({
            data: {
                originalUserId,
                proxyUserId,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                isActive: true,
            },
        });
        res.status(201).json({
            message: 'Proxy assigned successfully / 代理人設定成功',
            data: proxy,
        });
    }
    catch (error) {
        console.error('Assign Proxy Error:', error);
        res.status(500).json({ error: 'Internal server error / 設定代理人失敗' });
    }
};
/**
 * 代理人繼承邏輯核心 (Proxy Inheritance)
 * 解決如果 A 指定了 B 當代理人，但這段期間 B 也請假並指定了 C 當代理人時，
 * 實際擁有決策權的人必須自動層遞 (Inherit) 到 C。
 */
export const resolveEffectiveProxy = async (userId, targetDate = new Date(), visited = new Set()) => {
    // 防護機制：避免代理人設定形成無限迴圈 (A -> B -> A)
    if (visited.has(userId)) {
        return userId;
    }
    visited.add(userId);
    // 尋找當下這名使用者，是否有設定在 targetDate 天數內啟用中的 Proxy
    const activeProxyRecord = await prisma.userProxy.findFirst({
        where: {
            originalUserId: userId,
            isActive: true,
            startDate: { lte: targetDate },
            endDate: { gte: targetDate },
        },
    });
    if (!activeProxyRecord) {
        return userId;
    }
    // 遞迴尋找代理人的代理人 (Inheritance lookup)
    return resolveEffectiveProxy(activeProxyRecord.proxyUserId, targetDate, visited);
};
export const checkEffectiveProxy = async (req, res) => {
    try {
        const userId = req.user.userId;
        const effectiveProxyId = await resolveEffectiveProxy(userId);
        const user = await prisma.user.findUnique({
            where: { id: effectiveProxyId },
            select: { id: true, name: true, email: true },
        });
        res.status(200).json({
            message: effectiveProxyId === userId
                ? 'You do not have active proxies right now. You are acting for yourself.'
                : `Your current effective acting proxy is ${user?.name}`,
            effectiveProxyUserId: effectiveProxyId,
            proxyUser: user
        });
    }
    catch (error) {
        console.error('Check Effective Proxy Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
//# sourceMappingURL=proxy.controller.js.map