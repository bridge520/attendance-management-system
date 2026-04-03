import { Router } from 'express';
import { createOvertimeRequest, getLeaveBalances, getPendingOvertime, approveOvertime, getMyOvertimeRequests } from '../controllers/overtime.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', createOvertimeRequest as any);
router.get('/my', getMyOvertimeRequests as any);
router.get('/balances', getLeaveBalances as any);
router.get('/pending', getPendingOvertime as any);
router.post('/approve', approveOvertime as any);

export default router;
