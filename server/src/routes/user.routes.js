import { Router } from 'express';
import { getAllUsers, createUser, updateUser } from '../controllers/user.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
const router = Router();
// 管理員專用
router.use(authenticateToken);
router.get('/', getAllUsers);
router.post('/', createUser);
router.patch('/:id', updateUser);
export default router;
//# sourceMappingURL=user.routes.js.map