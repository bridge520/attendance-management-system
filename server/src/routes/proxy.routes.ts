import { Router } from 'express';
import { assignProxy, checkEffectiveProxy } from '../controllers/proxy.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticateToken as any);

router.post('/', assignProxy as any);
router.get('/effective', checkEffectiveProxy as any);

export default router;
