// File: server/src/middleware/auth.js
// Two guards for protected routes:
//   requireAuth -> "are you logged in?"   (401 if not)
//   requireRole -> "are you allowed in?"  (403 if not)

import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

// Checks the login token and loads the user from the database
export async function requireAuth(req, res, next) {
  // The token arrives as:  Authorization: Bearer <token>
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError("Please log in to continue", 401);
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError("Your session is invalid or has expired. Please log in again", 401);
  }

  // Look the user up in the database EVERY time, so a deactivated account
  // or a changed role takes effect immediately instead of when the token expires.
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, role: true, isActive: true }
  });

  if (!user || !user.isActive) {
    throw new AppError("This account is no longer available", 401);
  }

  // Make the user available to the next functions in the chain
  req.user = user;
  next();
}

// Usage: requireRole("ADMIN")  or  requireRole("ADMIN", "BUSINESS")
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}