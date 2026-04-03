import { Router } from 'express';
import { clockIn, clockOut, getMyAttendance, manualAdjustAttendance } from '../controllers/attendance.controller.js';
import { applyMakeUpPunch, getMyMakeUpPunches, getPendingMakeUpPunches, approveMakeUpPunch } from '../controllers/makeup.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

// 所有考勤路由都需要登入狀態
router.use(authenticateToken as any);

router.post('/clock-in', clockIn as any);
router.post('/clock-out', clockOut as any);
router.get('/my', getMyAttendance as any);

// 補卡相關
router.post('/makeup', applyMakeUpPunch as any);
router.get('/makeup/my', getMyMakeUpPunches as any);
router.get('/makeup/pending', getPendingMakeUpPunches as any);
router.post('/makeup/:id/approve', approveMakeUpPunch as any);

// 管理員專用：手動補卡 (保留舊有)
router.post('/adjust', manualAdjustAttendance as any);

export default router;
