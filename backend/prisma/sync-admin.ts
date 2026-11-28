import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function syncAdminCredentials() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before syncing.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const accountWithEmail = await prisma.admin.findUnique({ where: { email } });

  if (accountWithEmail) {
    await prisma.admin.update({
      where: { id: accountWithEmail.id },
      data: { password: hashedPassword },
    });
    console.log("Admin password synchronized for the configured email.");
    return;
  }

  const seededAdmins = await prisma.admin.findMany({
    where: { name: "Administrator" },
    select: { id: true },
    take: 2,
  });

  if (seededAdmins.length > 1) {
    throw new Error("Multiple seeded administrator accounts found; refusing to choose one.");
  }

  if (seededAdmins.length === 1) {
    await prisma.admin.update({
      where: { id: seededAdmins[0].id },
      data: { email, password: hashedPassword },
    });
    console.log("Seeded administrator credentials synchronized.");
    return;
  }

  const adminCount = await prisma.admin.count();
  if (adminCount > 0) {
    throw new Error("No unique seeded administrator found; refusing to modify another admin account.");
  }

  await prisma.admin.create({
    data: { email, password: hashedPassword, name: "Administrator" },
  });
  console.log("Configured administrator account created.");
}

syncAdminCredentials()
  .catch((error: unknown) => {
    console.error("Unable to synchronize admin credentials:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
