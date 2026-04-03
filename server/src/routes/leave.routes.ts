import { Router } from 'express';
import { 
  createLeaveRequest, 
  getMyLeaveRequests, 
  getPendingLeaves, 
  approveLeave 
} from '../controllers/leave.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

// 所有請假路由都需要登入狀態
router.use(authenticateToken as any);

router.post('/', createLeaveRequest as any);
router.get('/my', getMyLeaveRequests as any);

// 管理員專用
router.get('/pending', getPendingLeaves as any);
router.post('/approve', approveLeave as any);

export default router;
