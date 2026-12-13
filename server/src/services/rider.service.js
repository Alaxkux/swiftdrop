// File: server/src/services/rider.service.js
// Business logic for a rider's own profile, availability and location.

import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { ACTIVE_DELIVERY_STATUSES } from "../config/assignment.js";
import { expireStaleOffers } from "./assignment.service.js";

// Which fields we send back (the account info never includes the password hash)
const profileSelect = {
  id: true,
  phone: true,
  vehicleType: true,
  vehicleNumber: true,
  isAvailable: true,
  lastLatitude: true,
  lastLongitude: true,
  lastLocationAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true, email: true } }
};

// Finds the profile that belongs to this user id
export async function getRiderProfile(userId) {
  const profile = await prisma.riderProfile.findUnique({
    where: { userId },
    select: profileSelect
  });

  if (!profile) {
    throw new AppError("Rider profile not found", 404);
  }

  return profile;
}

// Updates only the fields that were sent
export async function updateRiderProfile(userId, data) {
  // Reuse the check above so a missing profile gives a clean 404
  await getRiderProfile(userId);

  return prisma.riderProfile.update({
    where: { userId },
    data,
    select: profileSelect
  });
}

// The "I'm on shift" switch
export async function setAvailability(userId, isAvailable) {
  const profile = await getRiderProfile(userId);

  // A rider can't go ONLINE until the company knows how to reach them and what they drive.
  if (isAvailable && (!profile.phone || !profile.vehicleType || !profile.vehicleNumber)) {
    throw new AppError(
      "Complete your profile (phone, vehicle type and vehicle number) before going online",
      422
    );
  }

  // A rider can't go OFFLINE while holding a job: a waiting offer, or a delivery in progress
  if (!isAvailable) {
    // Close timed-out offers first, so an old unanswered offer doesn't block them
    await expireStaleOffers({ riderId: profile.id });

    const activeJobs = await prisma.assignment.count({
      where: {
        riderId: profile.id,
        OR: [
          { status: "PENDING" },
          { status: "ACCEPTED", delivery: { status: { in: ACTIVE_DELIVERY_STATUSES } } }
        ]
      }
    });

    if (activeJobs > 0) {
      throw new AppError("Finish or decline your current delivery before going offline", 409);
    }
  }

  return prisma.riderProfile.update({
    where: { userId },
    data: { isAvailable },
    select: profileSelect
  });
}

// Saves the rider's newest position (we keep only the latest, not a history)
export async function updateLocation(userId, { latitude, longitude }) {
  const recordedAt = new Date(); // the SERVER decides the time, so riders can't fake "fresh"

  // updateMany lets us update and check "did anything match?" in a single query
  const result = await prisma.riderProfile.updateMany({
    where: { userId },
    data: { lastLatitude: latitude, lastLongitude: longitude, lastLocationAt: recordedAt }
  });

  if (result.count === 0) {
    throw new AppError("Rider profile not found", 404);
  }

  return { latitude, longitude, recordedAt };
}