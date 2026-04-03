import { prisma } from './src/lib/prisma.js';
import jwt from 'jsonwebtoken';
async function test() {
    try {
        const user = await prisma.user.findUnique({
            where: { email: 'admin@example.com' },
        });
        console.log('User:', user);
        if (user) {
            const token = jwt.sign({ userId: user.id, role: user.role }, 'super-secret-key', { expiresIn: '1d' });
            console.log('Token:', token);
        }
    }
    catch (err) {
        console.error('Crash:', err);
    }
}
test();
//# sourceMappingURL=test.js.map