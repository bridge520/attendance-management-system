import type { Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
/**
 * 獲取所有「待我審核」的假單 (含身為代理人的權限)
 */
export declare const getPendingLeaves: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 審核假單 (支援多級簽核流轉)
 */
export declare const approveLeave: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 提交請假申請 (Create Leave Request)
 */
export declare const createLeaveRequest: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 獲取我的請假歷史
 */
export declare const getMyLeaveRequests: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=leave.controller.d.ts.map