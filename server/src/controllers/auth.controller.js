import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user)
            return res.status(401).json({ error: '帳號或密碼錯誤' });
        let isMatch = false;
        // 檢查是否為已加密密碼 (Bcrypt hash 以 $2b$ 開頭)
        if (user.password.startsWith('$2b$')) {
            isMatch = await bcrypt.compare(password, user.password);
        }
        else {
            // 漸進式移轉：如果是明碼且比對成功
            if (password === user.password) {
                isMatch = true;
                // 自動升級密碼為 Bcrypt
                console.log(`🔐 正在自動升級使用者安全性：${user.email}`);
                const hashedPassword = await bcrypt.hash(password, 10);
                await prisma.user.update({
                    where: { id: user.id },
                    data: { password: hashedPassword }
                });
            }
        }
        if (!isMatch)
            return res.status(401).json({ error: '帳號或密碼錯誤' });
        const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            token,
            user: { id: user.id, email: user.email, name: user.name, role: user.role }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: '伺服器錯誤' });
    }
};
//# sourceMappingURL=auth.controller.js.map