// File: server/src/services/delivery.service.js
// Business logic for deliveries: create, list and view.

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { generateTrackingNumber } from "../utils/trackingNumber.js";

// Exactly which fields we send back about a place
const locationSelect = {
  type: true,
  address: true,
  city: true,
  state: true,
  latitude: true,
  longitude: true
};

// The full view of one delivery (used after creating, and for "view one")
const deliverySelect = {
  id: true,
  trackingNumber: true,
  status: true,
  packageDescription: true,
  packageSize: true,
  recipientName: true,
  recipientPhone: true,
  createdAt: true,
  updatedAt: true,
  locations: { select: locationSelect },
  // oldest first, so it reads like a diary
  statusHistory: {
    select: { status: true, note: true, createdAt: true },
    orderBy: { createdAt: "asc" }
  }
};

// A shorter view for lists
const deliveryListSelect = {
  id: true,
  trackingNumber: true,
  status: true,
  packageSize: true,
  recipientName: true,
  createdAt: true,
  locations: { select: { type: true, address: true, city: true } }
};

// Works out WHOSE deliveries we're talking about, using the logged-in user.
// A customer owns deliveries through their CustomerProfile,
// a business through their BusinessProfile.
async function getOwnerFilter(user) {
  if (user.role === "CUSTOMER") {
    const profile = await prisma.customerProfile.findUnique({
      where: { userId: user.id },
      select: { id: true }
    });
    if (!profile) throw new AppError("Customer profile not found", 404);
    return { customerId: profile.id };
  }

  if (user.role === "BUSINESS") {
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: user.id },
      select: { id: true }
    });
    if (!profile) throw new AppError("Business profile not found", 404);
    return { businessId: profile.id };
  }

  // Routes already block other roles, but we protect ourselves here too
  throw new AppError("You do not have permission to do this", 403);
}

export async function createDelivery(user, data) {
  const {
    recipientName,
    recipientPhone,
    packageDescription,
    packageSize,
    pickup,
    destination
  } = data;

  // Who owns this delivery? (decided by the server, never by the request)
  const owner = await getOwnerFilter(user);

  // Try up to 3 times in the unlikely case two deliveries get the same tracking number
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // ONE create call with nested children = ONE transaction.
      // Either the delivery, both places and the first diary entry are ALL saved, or NOTHING is.
      return await prisma.delivery.create({
        data: {
          trackingNumber: generateTrackingNumber(),
          ...owner,
          recipientName,
          recipientPhone,
          packageDescription,
          packageSize,
          locations: {
            create: [
              { type: "PICKUP", ...pickup },
              { type: "DESTINATION", ...destination }
            ]
          },
          statusHistory: {
            create: { status: "PENDING", note: "Delivery request created" }
          }
        },
        select: deliverySelect
      });
    } catch (error) {
      // P2002 = "this value must be unique". Only retry if it was the tracking number.
      const target = error?.meta?.target;
      const trackingCollision =
        error?.code === "P2002" && Array.isArray(target) && target.includes("trackingNumber");

      if (trackingCollision && attempt < 3) continue;
      throw error; // any other problem is handled by the error handler
    }
  }
}

// One page of this user's own deliveries
export async function listDeliveries(user, { page, limit }) {
  const where = await getOwnerFilter(user);

  const [deliveries, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where,
      select: deliveryListSelect,
      orderBy: { createdAt: "desc" }, // newest first
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.delivery.count({ where })
  ]);

  return {
    deliveries,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

// One delivery, but ONLY if it belongs to this user
export async function getDeliveryById(user, id) {
  // A badly formed id would make the database complain, so we answer 404 right away
  if (!z.uuid().safeParse(id).success) {
    throw new AppError("Delivery not found", 404);
  }

  const owner = await getOwnerFilter(user);

  // The id AND the owner must both match
  const delivery = await prisma.delivery.findFirst({
    where: { id, ...owner },
    select: deliverySelect
  });

  // Not found and "not yours" give the SAME answer, so strangers can't probe for real ids
  if (!delivery) {
    throw new AppError("Delivery not found", 404);
  }

  return delivery;
}