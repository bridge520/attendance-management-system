import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
async function main() {
    console.log("🚀 Start seeding comprehensive test data...");
    // 1. Create Users with different roles
    // Password: password123 (In real app use bcrypt)
    const users = [
        { email: "admin@example.com", name: "System Admin", role: "ADMIN" },
        { email: "manager1@example.com", name: "Manager Zhang", role: "USER" },
        { email: "employee1@example.com", name: "Employee Lee", role: "USER" },
        { email: "employee2@example.com", name: "Employee Chen", role: "USER" },
    ];
    const createdUsers = {};
    for (const u of users) {
        createdUsers[u.email] = await prisma.user.upsert({
            where: { email: u.email },
            update: { role: u.role, name: u.name },
            create: { ...u, password: "password123", seniority: 2 }
        });
    }
    // 2. Create JobSite for Geofencing test (Taipei 101 as sample)
    await prisma.jobSite.upsert({
        where: { id: "taipei-101-site" },
        update: {},
        create: {
            id: "taipei-101-site",
            name: "Taipei 101 HQ",
            latitude: 25.0339,
            longitude: 121.5645,
            radius: 500
        }
    });
    // 3. Create Allowed IP Range
    await prisma.allowedIPRange.upsert({
        where: { ipPattern: "127.0.0.1" },
        update: {},
        create: { ipPattern: "127.0.0.1", description: "Local Testing" }
    });
    // 4. Create Multi-stage Workflow Policies
    // Leave Policy: Stage 1 (Manager Zhang) -> Stage 2 (Admin)
    const leavePolicy = await prisma.workflowPolicy.create({
        data: {
            name: "Standard Leave Policy",
            requestType: "LEAVE",
            stages: {
                create: [
                    { sequence: 1, approverUserId: createdUsers["manager1@example.com"].id },
                    { sequence: 2, approverRole: "ADMIN" }
                ]
            }
        }
    });
    // Overtime Policy: Stage 1 (Admin)
    const otPolicy = await prisma.workflowPolicy.create({
        data: {
            name: "Standard OT Policy",
            requestType: "OVERTIME",
            stages: {
                create: [
                    { sequence: 1, approverRole: "ADMIN" }
                ]
            }
        }
    });
    console.log("✅ Seed finished successfully.");
    console.log({
        users: Object.keys(createdUsers),
        policies: [leavePolicy.name, otPolicy.name],
        site: "Taipei 101 HQ"
    });
}
main()
    .catch((e) => {
    console.error("❌ Seed Error:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
});
//# sourceMappingURL=seed.js.map