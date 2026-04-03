import type { Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
export declare const getLeaveBalances: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getPendingOvertime: (req: AuthRequest, res: Response) => Promise<void>;
export declare const approveOvertime: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 提交加班申請 (Create Overtime Request)
 */
export declare const createOvertimeRequest: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=overtime.controller.d.ts.map