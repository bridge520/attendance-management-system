import "dotenv/config";
import { PrismaClient } from "@prisma/client";
// Ensure DATABASE_URL is set before client is initialized
const url = process.env.DATABASE_URL || "postgresql://ams_user:ams_password@localhost:5432/attendance_db";
export const prisma = new PrismaClient({
    datasources: {
        db: {
            url: url
        }
    },
    log: ['info', 'query', 'warn', 'error'],
});
//# sourceMappingURL=prisma.js.map