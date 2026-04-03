import { Router } from 'express';
import { createOvertimeRequest, getLeaveBalances, getPendingOvertime, approveOvertime } from '../controllers/overtime.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
const router = Router();
router.use(authenticateToken);
router.post('/', createOvertimeRequest);
router.get('/balances', getLeaveBalances);
router.get('/pending', getPendingOvertime);
router.post('/approve', approveOvertime);
export default router;
//# sourceMappingURL=overtime.routes.js.map