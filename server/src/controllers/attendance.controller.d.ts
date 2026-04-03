import type { Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
export declare const clockIn: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 簽退邏輯 (Clock-out)
 * 驗證並更新最近一次未結案的簽到記錄
 */
export declare const clockOut: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 獲取個人出勤歷史
 */
export declare const getMyAttendance: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 管理員補卡功能 (Manual Adjustment)
 */
export declare const manualAdjustAttendance: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=attendance.controller.d.ts.map