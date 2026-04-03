import { prisma } from "./lib/prisma.js";

async function check() {
  try {
    const users = await prisma.user.findMany();
    console.log("Users:", users.map(u => ({ id: u.id, email: u.email, role: u.role })));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}

check();
