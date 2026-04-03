import { PrismaClient } from "@prisma/client";
import "dotenv/config";
async function test() {
    const prisma = new PrismaClient();
    try {
        const users = await prisma.user.findMany();
        console.log("Success:", users.length);
    }
    catch (e) {
        console.error("Test Failed:", e);
    }
    finally {
        await prisma.$disconnect();
    }
}
test();
//# sourceMappingURL=debug_prisma.js.map