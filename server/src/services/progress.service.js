// File: server/src/services/progress.service.js
// A rider moves a delivery along its journey: PICKED_UP -> IN_TRANSIT -> DELIVERED (or FAILED).

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { assertTransition } from "../utils/deliveryStatus.js";

// Notes written automatically when the rider doesn't type one
const DEFAULT_NOTES = {
  PICKED_UP: "Package picked up",
  IN_TRANSIT: "On the way to the destination",
  DELIVERED: "Package delivered"
};

export async function updateDeliveryProgress(user, deliveryId, { status: nextStatus, note }) {
  // A badly formed id would make the database complain, so we answer 404 right away
  if (!z.uuid().safeParse(deliveryId).success) {
    throw new AppError("Delivery not found", 404);
  }

  const profile = await prisma.riderProfile.findUnique({
    where: { userId: user.id },
    select: { id: true }
  });
  if (!profile) throw new AppError("Rider profile not found", 404);

  // The rider must hold an ACCEPTED assignment for THIS delivery.
  // If not, we say "not found" so strangers can't tell which delivery ids are real.
  const assignment = await prisma.assignment.findFirst({
    where: { deliveryId, riderId: profile.id, status: "ACCEPTED" },
    select: { delivery: { select: { trackingNumber: true, status: true } } }
  });
  if (!assignment) throw new AppError("Delivery not found", 404);

  const currentStatus = assignment.delivery.status;

  // Is this move allowed by the arrows table? (throws a 409 if not)
  assertTransition(currentStatus, nextStatus);

  await prisma.$transaction(async (tx) => {
    // Compare-and-set: move it ONLY IF it's still in the status we just read.
    // If the rider double-taps, the second request finds count = 0 and is refused.
    const moved = await tx.delivery.updateMany({
      where: { id: deliveryId, status: currentStatus },
      data: { status: nextStatus }
    });
    if (moved.count !== 1) {
      throw new AppError("This delivery's status just changed. Refresh and try again", 409);
    }

    // The diary entry is saved in the SAME transaction, so the status and its history never disagree
    await tx.deliveryStatusHistory.create({
      data: { deliveryId, status: nextStatus, note: note ?? DEFAULT_NOTES[nextStatus] }
    });
  });

  return {
    id: deliveryId,
    trackingNumber: assignment.delivery.trackingNumber,
    previousStatus: currentStatus,
    status: nextStatus
  };
}