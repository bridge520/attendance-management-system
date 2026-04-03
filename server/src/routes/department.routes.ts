import { Router } from 'express';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../controllers/department.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(authenticateToken as any);

router.get('/', getDepartments as any);
router.post('/', createDepartment as any);
router.patch('/:id', updateDepartment as any);
router.delete('/:id', deleteDepartment as any);

export default router;
