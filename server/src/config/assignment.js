// File: server/src/config/assignment.js
// The rules and numbers the matching engine uses.
// Change them HERE, not buried inside the logic.

export const ASSIGNMENT_CONFIG = {
  maxLocationAgeMinutes: 10, // a rider's position older than this is considered out of date
  maxPickupDistanceKm: 15,   // riders further than this from the pickup are not offered the job
  maxActiveJobs: 1,          // a rider handles one delivery at a time (for now)
  offerTimeoutSeconds: 120   // a rider has 2 minutes to answer an offer
};

// Which vehicles can carry which package size
export const VEHICLES_FOR_SIZE = {
  SMALL: ["BICYCLE", "MOTORCYCLE", "CAR", "VAN", "TRUCK"],
  MEDIUM: ["MOTORCYCLE", "CAR", "VAN", "TRUCK"],
  LARGE: ["CAR", "VAN", "TRUCK"],
  EXTRA_LARGE: ["VAN", "TRUCK"]
};

// Delivery statuses that mean "the rider is busy with this delivery right now"
export const ACTIVE_DELIVERY_STATUSES = ["ACCEPTED", "PICKED_UP", "IN_TRANSIT"];