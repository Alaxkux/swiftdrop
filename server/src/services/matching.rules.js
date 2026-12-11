// File: server/src/services/matching.rules.js
// The PURE rules of matching: no database in here, just input -> output.
// That makes them very easy to test.

import { ASSIGNMENT_CONFIG, VEHICLES_FOR_SIZE } from "../config/assignment.js";
import { haversineKm } from "../utils/geo.js";

// Checks ONE rider against ONE delivery.
// rider:   { id, name, accountActive, isAvailable, vehicleType, lastLatitude,
//            lastLongitude, lastLocationAt, activeJobs }
// context: { pickup: { latitude, longitude }, packageSize, now, alreadyOffered (a Set of rider ids) }
export function evaluateRider(rider, context, config = ASSIGNMENT_CONFIG) {
  // We collect EVERY reason a rider fails, not just the first, so admins can see the full picture
  const reasons = [];

  if (!rider.accountActive) reasons.push("ACCOUNT_INACTIVE");
  if (!rider.isAvailable) reasons.push("NOT_AVAILABLE");
  if (context.alreadyOffered.has(rider.id)) reasons.push("ALREADY_OFFERED_THIS_DELIVERY");

  // Can this vehicle carry this package size? (unknown sizes allow nobody)
  const allowedVehicles = VEHICLES_FOR_SIZE[context.packageSize] ?? [];
  if (!rider.vehicleType || !allowedVehicles.includes(rider.vehicleType)) {
    reasons.push("VEHICLE_NOT_SUITABLE");
  }

  if (rider.activeJobs >= config.maxActiveJobs) reasons.push("ALREADY_BUSY");

  // Location checks
  let distanceKm = null;
  let locationAgeMinutes = null;

  const hasLocation =
    rider.lastLatitude !== null &&
    rider.lastLatitude !== undefined &&
    rider.lastLongitude !== null &&
    rider.lastLongitude !== undefined &&
    rider.lastLocationAt;

  if (!hasLocation) {
    reasons.push("NO_LOCATION");
  } else {
    // How old is the position? (never below 0, in case of small clock differences)
    locationAgeMinutes = Math.max(0, (context.now - new Date(rider.lastLocationAt)) / 60000);
    if (locationAgeMinutes > config.maxLocationAgeMinutes) reasons.push("LOCATION_TOO_OLD");

    distanceKm = haversineKm(
      rider.lastLatitude,
      rider.lastLongitude,
      context.pickup.latitude,
      context.pickup.longitude
    );
    if (distanceKm > config.maxPickupDistanceKm) reasons.push("TOO_FAR");
  }

  return {
    riderId: rider.id,
    name: rider.name,
    vehicleType: rider.vehicleType,
    eligible: reasons.length === 0,
    reasons,
    distanceKm,
    locationAgeMinutes
  };
}

// Keeps only eligible riders and sorts them: closest first.
// If two are equally close, the one with the fresher location wins.
export function rankCandidates(evaluations) {
  return evaluations
    .filter((result) => result.eligible)
    .sort((a, b) => {
      if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
      return a.locationAgeMinutes - b.locationAgeMinutes;
    });
}