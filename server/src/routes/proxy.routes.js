import { Router } from 'express';
import { assignProxy, checkEffectiveProxy } from '../controllers/proxy.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
const router = Router();
router.use(authenticateToken);
router.post('/', assignProxy);
router.get('/effective', checkEffectiveProxy);
export default router;
//# sourceMappingURL=proxy.routes.js.map