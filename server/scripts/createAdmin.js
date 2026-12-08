// File: server/scripts/createAdmin.js
// Run with:  npm run create-admin
// Creates the FIRST admin account from values in .env.
// Public signup can't create admins on purpose, so this is the only way in.

import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/db.js";

async function main() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  // Stop early if any setting is missing
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first");
  }

  // Admin accounts are powerful, so we insist on a longer password
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();

  // If the account already exists, do NOT overwrite it. Running this twice is safe.
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`A user with email ${email} already exists (role: ${existing.role}). Nothing changed.`);
    return;
  }

  // Scramble the password, exactly like normal signup does
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await prisma.user.create({
    data: { name: ADMIN_NAME.trim(), email, passwordHash, role: "ADMIN" },
    select: { id: true, email: true, role: true }
  });

  console.log(`Admin created: ${admin.email} (${admin.role})`);
}

main()
  .catch((error) => {
    console.error("Could not create admin:", error.message);
    process.exitCode = 1; // tells the terminal that the script failed
  })
  // Always close the database connection, otherwise the script would hang
  .finally(() => prisma.$disconnect());