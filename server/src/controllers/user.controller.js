import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
export const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, email: true, name: true, role: true, seniority: true, createdAt: true }
        });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};
export const createUser = async (req, res) => {
    const { email, password, name, role, seniority } = req.body;
    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing)
            return res.status(400).json({ error: 'Email already exists' });
        // 🔐 加密新密碼
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: role || 'USER',
                seniority: parseInt(seniority) || 0
            }
        });
        res.status(201).json({ id: user.id, email: user.email, name: user.name });
    }
    catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};
export const updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, role, seniority, password } = req.body;
    try {
        const data = {};
        if (name)
            data.name = name;
        if (role)
            data.role = role;
        if (seniority !== undefined)
            data.seniority = parseInt(seniority);
        // 🔐 如果有提供新密碼，則加密後再儲存
        if (password && password.trim() !== '') {
            data.password = await bcrypt.hash(password, 10);
        }
        const user = await prisma.user.update({
            where: { id: id },
            data
        });
        res.json({ id: user.id, name: user.name, role: user.role });
    }
    catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
};
//# sourceMappingURL=user.controller.js.map