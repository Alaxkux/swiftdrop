// File: server/src/services/customer.service.js
// Business logic for a customer's own profile.

import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";

// Which fields we send back (includes the basic account info, never the password hash)
const profileSelect = {
  id: true,
  phone: true,
  address: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true, email: true } }
};

// Finds the profile that belongs to this user id
export async function getCustomerProfile(userId) {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: profileSelect
  });

  if (!profile) {
    throw new AppError("Customer profile not found", 404);
  }

  return profile;
}

// Updates only the fields that were sent
export async function updateCustomerProfile(userId, data) {
  // Reuse the check above so a missing profile gives a clean 404
  await getCustomerProfile(userId);

  return prisma.customerProfile.update({
    where: { userId },
    data,
    select: profileSelect
  });
}