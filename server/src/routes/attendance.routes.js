import { Router } from 'express';
import { clockIn, clockOut, getMyAttendance, manualAdjustAttendance } from '../controllers/attendance.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
const router = Router();
// 所有考勤路由都需要登入狀態
router.use(authenticateToken);
router.post('/clock-in', clockIn);
router.post('/clock-out', clockOut);
router.get('/my', getMyAttendance);
// 管理員專用：手動補卡
router.post('/adjust', manualAdjustAttendance);
export default router;
//# sourceMappingURL=attendance.routes.js.map