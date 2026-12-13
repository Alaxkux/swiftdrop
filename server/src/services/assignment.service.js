// File: server/src/services/assignment.service.js
// Everything about offers: making them, listing them, answering them, expiring them.
//
// THE KEY TRICK in this file is "compare-and-set":
//   updateMany({ where: { id, status: "PENDING" }, data: { status: "ASSIGNED" } })
// means "change it ONLY IF it's still PENDING", and tells us how many rows changed.
// If two requests race, the database lets one win (count = 1) and the other lose (count = 0).

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { ASSIGNMENT_CONFIG, ACTIVE_DELIVERY_STATUSES } from "../config/assignment.js";
import { assertTransition } from "../utils/deliveryStatus.js";
import { findCandidatesForDelivery } from "./matching.service.js";

// What a rider is allowed to see about an offer
const riderAssignmentSelect = {
  id: true,
  status: true,
  assignedAt: true,
  expiresAt: true,
  respondedAt: true,
  delivery: {
    select: {
      id: true,
      trackingNumber: true,
      status: true,
      packageSize: true,
      packageDescription: true,
      recipientName: true,
      recipientPhone: true,
      locations: {
        select: { type: true, address: true, city: true, state: true, latitude: true, longitude: true }
      }
    }
  }
};

// Hides the recipient's contact details until the rider has ACCEPTED the job
function toRiderView(assignment) {
  const { recipientName, recipientPhone, ...delivery } = assignment.delivery;
  const accepted = assignment.status === "ACCEPTED";

  return {
    ...assignment,
    delivery: { ...delivery, ...(accepted ? { recipientName, recipientPhone } : {}) }
  };
}

// Finds the rider profile that belongs to the logged-in user
async function getRiderId(userId) {
  const profile = await prisma.riderProfile.findUnique({
    where: { userId },
    select: { id: true }
  });
  if (!profile) throw new AppError("Rider profile not found", 404);
  return profile.id;
}

// ---------- EXPIRY ----------

// Finds offers nobody answered in time and closes them.
// Pass riderId or assignmentId to only check some offers.
export async function expireStaleOffers({ riderId, assignmentId } = {}) {
  const where = { status: "PENDING", expiresAt: { lt: new Date() } };
  if (riderId) where.riderId = riderId;
  if (assignmentId) where.id = assignmentId;

  const stale = await prisma.assignment.findMany({
    where,
    select: { id: true, deliveryId: true }
  });

  let expired = 0;

  for (const offer of stale) {
    // Each offer is closed in its own transaction: offer -> EXPIRED, delivery -> PENDING, diary entry
    const closed = await prisma.$transaction(async (tx) => {
      // Compare-and-set: only expire it if it's STILL waiting (the rider may have just answered)
      const claimed = await tx.assignment.updateMany({
        where: { id: offer.id, status: "PENDING" },
        data: { status: "EXPIRED" }
      });
      if (claimed.count !== 1) return false;

      const reopened = await tx.delivery.updateMany({
        where: { id: offer.deliveryId, status: "ASSIGNED" },
        data: { status: "PENDING" }
      });

      if (reopened.count === 1) {
        await tx.deliveryStatusHistory.create({
          data: {
            deliveryId: offer.deliveryId,
            status: "PENDING",
            note: "Offer expired. Looking for another rider"
          }
        });
      }

      return true;
    });

    if (closed) expired++;
  }

  return expired;
}

// ---------- ADMIN: MAKE AN OFFER ----------

// Offers a delivery to a rider. If riderId is not given, we use the best candidate.
export async function offerDelivery(deliveryId, requestedRiderId) {
  // Free up riders whose old offers timed out, so they can be considered again
  await expireStaleOffers();

  // The matching engine from Day 15 (throws 404 / 409 / 422 by itself when needed)
  const matching = await findCandidatesForDelivery(deliveryId);

  let chosen;

  if (requestedRiderId) {
    // The admin picked a rider: they must still pass every eligibility rule
    chosen = matching.candidates.find((candidate) => candidate.riderId === requestedRiderId);

    if (!chosen) {
      const excluded = matching.excluded.find((rider) => rider.riderId === requestedRiderId);
      if (!excluded) throw new AppError("Rider not found", 404);
      throw new AppError(`This rider is not eligible: ${excluded.reasons.join(", ")}`, 409);
    }
  } else {
    // Otherwise take the top-ranked candidate
    chosen = matching.candidates[0];
    if (!chosen) throw new AppError("No eligible rider is available for this delivery right now", 409);
  }

  // Make sure the status table allows this move
  assertTransition("PENDING", "ASSIGNED");

  const expiresAt = new Date(Date.now() + ASSIGNMENT_CONFIG.offerTimeoutSeconds * 1000);

  try {
    return await prisma.$transaction(async (tx) => {
      // 1. Claim the delivery. If another request got there first, count will be 0.
      const claimed = await tx.delivery.updateMany({
        where: { id: deliveryId, status: "PENDING" },
        data: { status: "ASSIGNED" }
      });
      if (claimed.count !== 1) {
        throw new AppError("This delivery was just taken by another request", 409);
      }

      // 2. Create the offer
      const assignment = await tx.assignment.create({
        data: { deliveryId, riderId: chosen.riderId, status: "PENDING", expiresAt },
        select: { id: true, deliveryId: true, riderId: true, status: true, assignedAt: true, expiresAt: true }
      });

      // 3. Write the diary entry (no rider name: customers will be able to read this later)
      await tx.deliveryStatusHistory.create({
        data: { deliveryId, status: "ASSIGNED", note: "Offered to a rider" }
      });

      // Everything above is saved together, or none of it is.
      return {
        ...assignment,
        rider: { name: chosen.name, vehicleType: chosen.vehicleType, distanceKm: chosen.distanceKm }
      };
    });
  } catch (error) {
    // The database safety nets (partial unique indexes) report a clash as P2002
    if (error?.code === "P2002") {
      throw new AppError("This delivery or this rider already has an active offer", 409);
    }
    throw error;
  }
}

// ---------- RIDER: SEE AND ANSWER OFFERS ----------

// The rider's current offers and accepted jobs
export async function listRiderAssignments(user) {
  const riderId = await getRiderId(user.id);

  // Close any offers that timed out, so the rider only sees live ones
  await expireStaleOffers({ riderId });

  const assignments = await prisma.assignment.findMany({
    where: {
      riderId,
      OR: [
        { status: "PENDING" },
        { status: "ACCEPTED", delivery: { status: { in: ACTIVE_DELIVERY_STATUSES } } }
      ]
    },
    select: riderAssignmentSelect,
    orderBy: { assignedAt: "desc" }
  });

  return assignments.map(toRiderView);
}

// The rider says ACCEPT or REJECT
export async function respondToAssignment(user, assignmentId, action) {
  // A badly formed id would make the database complain, so we answer 404 right away
  if (!z.uuid().safeParse(assignmentId).success) {
    throw new AppError("Assignment not found", 404);
  }

  const riderId = await getRiderId(user.id);

  // If this offer has timed out, close it first
  await expireStaleOffers({ assignmentId });

  // The id AND the rider must both match (so riders can't answer each other's offers)
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, riderId },
    select: { id: true, deliveryId: true, status: true }
  });

  // "Not found" and "not yours" give the same answer
  if (!assignment) throw new AppError("Assignment not found", 404);

  if (assignment.status === "EXPIRED") throw new AppError("This offer has expired", 409);
  if (assignment.status !== "PENDING") throw new AppError("You have already responded to this offer", 409);

  const accepting = action === "ACCEPT";

  // The delivery moves ASSIGNED -> ACCEPTED, or ASSIGNED -> PENDING if the rider declines
  const nextDeliveryStatus = accepting ? "ACCEPTED" : "PENDING";
  assertTransition("ASSIGNED", nextDeliveryStatus);

  await prisma.$transaction(async (tx) => {
    // Compare-and-set on the offer: only if it's still PENDING and hasn't timed out
    const answered = await tx.assignment.updateMany({
      where: {
        id: assignment.id,
        status: "PENDING",
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }]
      },
      data: { status: accepting ? "ACCEPTED" : "REJECTED", respondedAt: new Date() }
    });
    if (answered.count !== 1) throw new AppError("This offer is no longer available", 409);

    // Compare-and-set on the delivery: only if it's still waiting for this answer
    const moved = await tx.delivery.updateMany({
      where: { id: assignment.deliveryId, status: "ASSIGNED" },
      data: { status: nextDeliveryStatus }
    });
    if (moved.count !== 1) {
      throw new AppError("This delivery is no longer waiting for your answer", 409);
    }

    await tx.deliveryStatusHistory.create({
      data: {
        deliveryId: assignment.deliveryId,
        status: nextDeliveryStatus,
        note: accepting ? "Rider accepted the delivery" : "Offer declined. Looking for another rider"
      }
    });
  });

  // Return the updated offer, in the rider's limited view
  const updated = await prisma.assignment.findUnique({
    where: { id: assignment.id },
    select: riderAssignmentSelect
  });

  return toRiderView(updated);
}