// File: server/src/services/auth.service.js
// The business logic for accounts. Controllers stay thin; the real work lives here.

import bcrypt from "bcryptjs";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { signToken } from "../utils/token.js";

// 12 = how much work hashing takes. Higher is safer but slower.
const SALT_ROUNDS = 12;

// A fake hash used when the email doesn't exist, so login takes about the same
// time whether or not the account exists (this makes guessing emails harder).
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

// The only user fields we ever send back (never passwordHash!)
const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true
};

// Creates a user AND their matching profile
export async function registerUser(data) {
  const { name, email, password, role, phone, businessName } = data;

  // Friendly early check for a duplicate email
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Pick which profile to create based on the role
  const profile = {};
  if (role === "CUSTOMER") profile.customerProfile = { create: { phone } };
  if (role === "RIDER") profile.riderProfile = { create: { phone } };
  if (role === "BUSINESS") profile.businessProfile = { create: { businessName, phone } };

  // Creating the user and the profile in ONE call means Prisma does both
  // together or neither (no half-created accounts).
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role, ...profile },
    select: safeUserSelect
  });

  return { user, token: signToken(user) };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always run a comparison, even for unknown emails (see DUMMY_HASH above)
  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_HASH
  );

  // Same message for "no such email" and "wrong password", so attackers can't tell which
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("This account has been deactivated", 403);
  }

  // Build the safe version of the user by hand, leaving passwordHash out
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  };

  return { user: safeUser, token: signToken(user) };
}

// Used by /auth/me: the user plus whichever profile they have
export async function getCurrentUser(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      ...safeUserSelect,
      customerProfile: true,
      riderProfile: true,
      businessProfile: true
    }
  });
}