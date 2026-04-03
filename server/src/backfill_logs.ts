import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL || "postgresql://ams_user:ams_password@localhost:5432/attendance_db";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function backfill() {
  console.log('Starting backfill...');
  
  const leaves = await prisma.leaveRequest.findMany({
    where: { status: { in: ['APPROVED', 'REJECTED'] } },
    include: { approvals: true }
  });
  
  const ots = await prisma.overtimeRequest.findMany({
    where: { status: { in: ['APPROVED', 'REJECTED'] } },
    include: { approvals: true }
  });

  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!admin) {
    console.error('No admin found for backfill');
    return;
  }

  for (const l of leaves) {
    if (l.approvals.length === 0) {
      await prisma.approvalLog.create({
        data: {
          leaveRequestId: l.id,
          approverId: admin.id,
          status: l.status,
          comment: 'System Backfill',
          createdAt: l.updatedAt
        }
      });
      console.log(`Backfilled leave: ${l.id}`);
    }
  }

  for (const o of ots) {
    if (o.approvals.length === 0) {
      await prisma.approvalLog.create({
        data: {
          otRequestId: o.id,
          approverId: admin.id,
          status: o.status,
          comment: 'System Backfill',
          createdAt: o.updatedAt
        }
      });
      console.log(`Backfilled OT: ${o.id}`);
    }
  }
  
  console.log('Backfill complete.');
  process.exit(0);
}

backfill().catch(err => { console.error(err); process.exit(1); });
