import { prisma } from "./lib/prisma.js";

async function dump() {
  const ots = await prisma.overtimeRequest.findMany({
    include: { policy: { include: { stages: true } } }
  });
  console.log(JSON.stringify(ots, null, 2));
  process.exit(0);
}

dump();
