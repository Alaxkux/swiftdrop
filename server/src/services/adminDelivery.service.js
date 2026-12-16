// File: server/src/services/adminDelivery.service.js
// What an admin can do to deliveries: look, cancel, mark returned, release and reassign.
//
// Every status change goes through the arrows table (assertTransition),
// uses compare-and-set, and saves its history entry in the same transaction.

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { assertTransition } from "../utils/deliveryStatus.js";
import { offerDelivery } from "./assignment.service.js";

// An offer is "active" while the rider hasn't answered, or has accepted and is still working
const ACTIVE_OFFER_STATUSES = ["PENDING", "ACCEPTED"];

// A badly formed id would make the database complain, so we answer 404 right away
function assertValidId(id) {
  if (!z.uuid().safeParse(id).success) {
    throw new AppError("Delivery not found", 404);
  }
}

// ---------- LOOKING ----------

// One page of ALL deliveries, with optional filters
export async function listAllDeliveries({ status, q, page, limit }) {
  const where = {};
  if (status) where.status = status;
  if (q) where.trackingNumber = { contains: q, mode: "insensitive" };

  const [rows, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where,
      select: {
        id: true,
        trackingNumber: true,
        status: true,
        packageSize: true,
        createdAt: true,
        customer: { select: { user: { select: { name: true } } } },
        business: { select: { businessName: true } },
        locations: { select: { type: true, city: true } },
        // The rider currently holding (or being offered) the delivery, if any
        assignments: {
          where: { status: { in: ACTIVE_OFFER_STATUSES } },
          select: { status: true, rider: { select: { user: { select: { name: true } } } } },
          take: 1
        }
      },
      orderBy: { createdAt: "desc" }, // newest first
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.delivery.count({ where })
  ]);

  // Flatten the nested data into something easy for a dashboard to show
  const deliveries = rows.map((delivery) => ({
    id: delivery.id,
    trackingNumber: delivery.trackingNumber,
    status: delivery.status,
    packageSize: delivery.packageSize,
    createdAt: delivery.createdAt,
    owner: delivery.customer?.user.name ?? delivery.business?.businessName ?? null,
    from: delivery.locations.find((place) => place.type === "PICKUP")?.city ?? null,
    to: delivery.locations.find((place) => place.type === "DESTINATION")?.city ?? null,
    currentRider: delivery.assignments[0]?.rider.user.name ?? null,
    offerStatus: delivery.assignments[0]?.status ?? null
  }));

  return {
    deliveries,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

// The FULL picture of one delivery (admins may see everything, including internal notes)
export async function getDeliveryForAdmin(id) {
  assertValidId(id);

  const delivery = await prisma.delivery.findUnique({
    where: { id },
    select: {
      id: true,
      trackingNumber: true,
      status: true,
      packageSize: true,
      packageDescription: true,
      recipientName: true,
      recipientPhone: true,
      createdAt: true,
      updatedAt: true,
      customer: { select: { user: { select: { name: true, email: true } } } },
      business: { select: { businessName: true, user: { select: { email: true } } } },
      locations: {
        select: { type: true, address: true, city: true, state: true, latitude: true, longitude: true }
      },
      // Every rider this delivery has been offered to, oldest first
      assignments: {
        select: {
          id: true,
          status: true,
          assignedAt: true,
          expiresAt: true,
          respondedAt: true,
          rider: { select: { id: true, vehicleType: true, user: { select: { name: true } } } }
        },
        orderBy: { assignedAt: "asc" }
      },
      // The internal diary, notes included
      statusHistory: {
        select: { status: true, note: true, createdAt: true },
        orderBy: { createdAt: "asc" }
      }
    }
  });

  if (!delivery) throw new AppError("Delivery not found", 404);

  return delivery;
}

// ---------- CHANGING ----------

// The one function behind cancel, return and release. It:
//   1. reads the current status and checks the arrows table
//   2. changes the status ONLY IF it is still what we read (compare-and-set)
//   3. optionally closes the rider's active offer
//   4. writes the history entry
// ...all inside ONE transaction, so it's saved completely or not at all.
async function changeStatus(id, nextStatus, { note, closeActiveOffers = false, requireActiveOffer = false }) {
  assertValidId(id);

  const delivery = await prisma.delivery.findUnique({
    where: { id },
    select: { status: true, trackingNumber: true }
  });
  if (!delivery) throw new AppError("Delivery not found", 404);

  // Is this move allowed? (throws a 409 if not)
  assertTransition(delivery.status, nextStatus);

  await prisma.$transaction(async (tx) => {
    const moved = await tx.delivery.updateMany({
      where: { id, status: delivery.status },
      data: { status: nextStatus }
    });
    if (moved.count !== 1) {
      throw new AppError("This delivery's status just changed. Refresh and try again", 409);
    }

    if (closeActiveOffers) {
      // The rider is taken off the job: their offer becomes CANCELLED
      const closed = await tx.assignment.updateMany({
        where: { deliveryId: id, status: { in: ACTIVE_OFFER_STATUSES } },
        data: { status: "CANCELLED" }
      });

      if (requireActiveOffer && closed.count !== 1) {
        throw new AppError("This delivery has no active rider offer to release", 409);
      }
    }

    await tx.deliveryStatusHistory.create({
      data: { deliveryId: id, status: nextStatus, note }
    });
  });

  return {
    id,
    trackingNumber: delivery.trackingNumber,
    previousStatus: delivery.status,
    status: nextStatus
  };
}

// Cancel a delivery (PENDING, ASSIGNED or ACCEPTED) and close any active offer
export function cancelDelivery(id, reason) {
  return changeStatus(id, "CANCELLED", {
    note: `Cancelled by admin: ${reason}`,
    closeActiveOffers: true
  });
}

// A FAILED delivery has been sent back to the sender
export function markReturned(id, note) {
  return changeStatus(id, "RETURNED", { note: note ?? "Package returned to sender" });
}

// Take the rider off the job. The delivery goes back to PENDING, ready for a new offer.
export function releaseDelivery(id, reason) {
  return changeStatus(id, "PENDING", {
    note: `Released by admin: ${reason}. Looking for another rider`,
    closeActiveOffers: true,
    requireActiveOffer: true
  });
}

// Release, then offer to a different rider.
// These are TWO steps, not one transaction. That's safe because the in-between state
// (PENDING, back in the queue) is a perfectly valid state for a delivery.
export async function reassignDelivery(id, { reason, riderId }) {
  const released = await releaseDelivery(id, reason);

  try {
    // The released rider counts as "already offered", so the matching engine won't pick them again
    const assignment = await offerDelivery(id, riderId);
    return { released, assignment };
  } catch (error) {
    // Be honest about the half-way state instead of hiding it
    if (error instanceof AppError) {
      throw new AppError(
        `The delivery was released but could not be re-offered: ${error.message}. It is back in the queue.`,
        error.statusCode
      );
    }
    throw error;
  }
}