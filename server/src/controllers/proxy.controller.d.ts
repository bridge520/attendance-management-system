import type { Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
/**
 * 指派代理人 (Assign Proxy)
 * 允許使用者在特定時間區間內，將其權限授權給他人。
 */
export declare const assignProxy: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * 代理人繼承邏輯核心 (Proxy Inheritance)
 * 解決如果 A 指定了 B 當代理人，但這段期間 B 也請假並指定了 C 當代理人時，
 * 實際擁有決策權的人必須自動層遞 (Inherit) 到 C。
 */
export declare const resolveEffectiveProxy: (userId: string, targetDate?: Date, visited?: Set<string>) => Promise<string>;
export declare const checkEffectiveProxy: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=proxy.controller.d.ts.map