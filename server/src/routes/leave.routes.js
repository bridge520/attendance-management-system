import { Router } from 'express';
import { createLeaveRequest, getMyLeaveRequests, getPendingLeaves, approveLeave } from '../controllers/leave.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
const router = Router();
// 所有請假路由都需要登入狀態
router.use(authenticateToken);
router.post('/', createLeaveRequest);
router.get('/my', getMyLeaveRequests);
// 管理員專用
router.get('/pending', getPendingLeaves);
router.post('/approve', approveLeave);
export default router;
//# sourceMappingURL=leave.routes.js.map