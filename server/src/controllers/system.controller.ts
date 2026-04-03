import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const getSystemConfig = async (req: Request, res: Response) => {
  const { key } = req.params;
  try {
    const config = await prisma.systemConfig.findUnique({ where: { key } });
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch config' });
  }
};

export const updateSystemConfig = async (req: Request, res: Response) => {
  const { key } = req.params;
  const { value } = req.body; // value should be a JSON string or object string
  try {
    const config = await prisma.systemConfig.upsert({
      where: { key },
      update: { value: typeof value === 'string' ? value : JSON.stringify(value) },
      create: { key, value: typeof value === 'string' ? value : JSON.stringify(value) }
    });
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update config' });
  }
};
export const getApprovalLogs = async (_req: any, res: Response) => {
  console.log('GET /api/system/approval-logs hit');
  try {
    const logs = await prisma.approvalLog.findMany({
      include: {
        approver: { select: { name: true } },
        leaveRequest: { include: { user: { select: { name: true } } } },
        otRequest: { include: { user: { select: { name: true } } } },
        makeUpRequest: { include: { user: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    console.log(`Found ${logs.length} logs`);
    res.json(logs);
  } catch (error) {
    console.error('Fetch Logs Error:', error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
};
