import { Router } from 'express';
import { getSystemConfig, updateSystemConfig, getApprovalLogs } from '../controllers/system.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(authenticateToken as any);

router.get('/approval-logs', getApprovalLogs as any);
router.get('/:key', getSystemConfig as any);
router.post('/:key', updateSystemConfig as any);

export default router;
