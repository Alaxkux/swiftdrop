// File: server/src/services/matching.service.js
// The part that talks to the database: loads the delivery and riders,
// then hands them to the pure rules in matching.rules.js.

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { ASSIGNMENT_CONFIG, ACTIVE_DELIVERY_STATUSES } from "../config/assignment.js";
import { evaluateRider, rankCandidates } from "./matching.rules.js";

// Tidy numbers for the response (2 decimals for km, 1 for minutes)
const round2 = (n) => (n === null ? null : Math.round(n * 100) / 100);
const round1 = (n) => (n === null ? null : Math.round(n * 10) / 10);

export async function findCandidatesForDelivery(deliveryId) {
  // A badly formed id would make the database complain, so we answer 404 right away
  if (!z.uuid().safeParse(deliveryId).success) {
    throw new AppError("Delivery not found", 404);
  }

  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: {
      id: true,
      status: true,
      packageSize: true,
      // Only the pickup place matters for matching
      locations: { where: { type: "PICKUP" }, select: { latitude: true, longitude: true } },
      // Riders who were already offered this delivery (accepted, rejected or expired)
      assignments: { select: { riderId: true } }
    }
  });

  if (!delivery) throw new AppError("Delivery not found", 404);

  // Only deliveries still waiting for a rider can be matched
  if (delivery.status !== "PENDING") {
    throw new AppError("Only PENDING deliveries can be matched", 409);
  }

  const pickup = delivery.locations[0];
  if (!pickup || pickup.latitude === null || pickup.longitude === null) {
    throw new AppError("This delivery's pickup has no coordinates yet, so it can't be matched", 422);
  }

  // Load all riders. (Fine at our current size. Later we'll narrow this in SQL first.)
  const riders = await prisma.riderProfile.findMany({
    select: {
      id: true,
      vehicleType: true,
      isAvailable: true,
      lastLatitude: true,
      lastLongitude: true,
      lastLocationAt: true,
      user: { select: { name: true, isActive: true } },
      // Count only the assignments that mean "this rider is busy right now":
      // an offer waiting for an answer, or an accepted delivery still in progress
      assignments: {
        where: {
          OR: [
            { status: "PENDING" },
            { status: "ACCEPTED", delivery: { status: { in: ACTIVE_DELIVERY_STATUSES } } }
          ]
        },
        select: { id: true }
      }
    }
  });

  const context = {
    pickup,
    packageSize: delivery.packageSize,
    now: new Date(),
    alreadyOffered: new Set(delivery.assignments.map((a) => a.riderId))
  };

  // Run the rules on every rider
  const evaluations = riders.map((rider) =>
    evaluateRider(
      {
        id: rider.id,
        name: rider.user.name,
        accountActive: rider.user.isActive,
        isAvailable: rider.isAvailable,
        vehicleType: rider.vehicleType,
        lastLatitude: rider.lastLatitude,
        lastLongitude: rider.lastLongitude,
        lastLocationAt: rider.lastLocationAt,
        activeJobs: rider.assignments.length
      },
      context
    )
  );

  const candidates = rankCandidates(evaluations).map((c, index) => ({
    rank: index + 1,
    riderId: c.riderId,
    name: c.name,
    vehicleType: c.vehicleType,
    distanceKm: round2(c.distanceKm),
    locationAgeMinutes: round1(c.locationAgeMinutes)
  }));

  const excluded = evaluations
    .filter((result) => !result.eligible)
    .map((r) => ({
      riderId: r.riderId,
      name: r.name,
      vehicleType: r.vehicleType,
      distanceKm: round2(r.distanceKm),
      reasons: r.reasons
    }));

  return {
    delivery: {
      id: delivery.id,
      packageSize: delivery.packageSize,
      pickup: { latitude: pickup.latitude, longitude: pickup.longitude }
    },
    rules: ASSIGNMENT_CONFIG, // shown so you can see which numbers were used
    candidates,
    excluded
  };
}