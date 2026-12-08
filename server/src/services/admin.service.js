// File: server/src/services/admin.service.js
// Business logic for admin-only features.

import prisma from "../config/db.js";

// Returns one page of users plus paging info
export async function listUsers({ page, limit }) {
  // $transaction runs both queries together so the numbers match
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" }, // newest first
      skip: (page - 1) * limit,       // skip the pages before this one
      take: limit                     // only take one page
    }),
    prisma.user.count()
  ]);

  return {
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}