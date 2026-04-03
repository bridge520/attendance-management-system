import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
    console.log('🔄 開始密碼移轉 (明碼 -> Bcrypt)...');
    const users = await prisma.user.findMany();
    for (const user of users) {
        if (user.password && !user.password.startsWith('$2b$')) {
            console.log(`🔐 正在加密使用者：${user.email}`);
            const hashedPassword = await bcrypt.hash(user.password, 10);
            await prisma.user.update({
                where: { id: user.id },
                data: { password: hashedPassword }
            });
        }
        else {
            console.log(`✅ 使用者：${user.email} 已具備加密密碼，跳過。`);
        }
    }
    console.log('🎉 密碼移轉完成！');
}
main()
    .catch((e) => {
    console.error('❌ 移轉過程中發生錯誤:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=migrate-passwords.js.map