import { Router } from 'express';
import { getAllUsers, createUser, updateUser } from '../controllers/user.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

// 管理員專用
router.use(authenticateToken as any);

router.get('/', getAllUsers as any);
router.post('/', createUser as any);
router.patch('/:id', updateUser as any);

export default router;
