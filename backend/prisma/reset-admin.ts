import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

function ask(question: string): Promise<string> {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      resolve(answer.trim());
    });
  });
}

function askHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal to enter the password securely.");
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const stdin = process.stdin;
    const stdout = process.stdout;

    const finish = (error?: Error) => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };

    const onData = (key: Buffer) => {
      for (const character of key.toString("utf8")) {
        if (character === "\u0003") {
          finish(new Error("Admin reset cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " ") {
          value += character;
          stdout.write("*");
        }
      }
    };

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

function removeAdminCredentialsFromEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return false;

  const contents = fs.readFileSync(envPath, "utf8");
  const newline = contents.includes("\r\n") ? "\r\n" : "\n";
  const hadFinalNewline = contents.endsWith("\n");
  const lines = contents.split(/\r?\n/);
  const filtered = lines.filter((line) => !/^\s*(?:#\s*)?ADMIN_(?:EMAIL|PASSWORD)\s*=/.test(line));

  if (filtered.length === lines.length) return false;
  const updated = filtered.join(newline);
  fs.writeFileSync(envPath, hadFinalNewline ? `${updated}${newline}` : updated, "utf8");
  return true;
}

async function resetAdminCredentials() {
  const email = (await ask("New admin email: ")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  const password = await askHidden("New admin password (minimum 8 characters): ");
  if (password.length < 8) {
    throw new Error("The new password must be at least 8 characters.");
  }

  const confirmation = await askHidden("Confirm new admin password: ");
  if (password !== confirmation) {
    throw new Error("The passwords do not match.");
  }

  let admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) {
    const admins = await prisma.admin.findMany({
      select: { id: true, email: true },
      take: 2,
    });

    if (admins.length > 1) {
      const currentEmail = (await ask("Current email of the admin account to update: ")).toLowerCase();
      admin = await prisma.admin.findUnique({ where: { email: currentEmail } });
      if (!admin) throw new Error("No admin account found with that email.");
    } else if (admins.length === 1) {
      admin = await prisma.admin.findUnique({ where: { id: admins[0].id } });
    }
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  if (admin) {
    await prisma.admin.update({
      where: { id: admin.id },
      data: { email, password: hashedPassword },
    });
  } else {
    await prisma.admin.create({
      data: { email, password: hashedPassword, name: "Administrator" },
    });
  }

  const removedEnvCredentials = removeAdminCredentialsFromEnv();
  console.log(admin ? "Admin credentials updated." : "Admin account created.");
  console.log(removedEnvCredentials
    ? "Removed ADMIN_EMAIL and ADMIN_PASSWORD from backend/.env."
    : "No admin credential entries found in backend/.env.");
}

resetAdminCredentials()
  .catch((error: unknown) => {
    console.error("Unable to reset admin credentials:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
