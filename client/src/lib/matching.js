// File: client/src/lib/matching.js
// Turns the matching engine's reason codes into plain words for admins.

const REASONS = {
  ACCOUNT_INACTIVE: "Account is deactivated",
  NOT_AVAILABLE: "Offline",
  ALREADY_OFFERED_THIS_DELIVERY: "Already offered this delivery",
  VEHICLE_NOT_SUITABLE: "Vehicle can't carry this size",
  ALREADY_BUSY: "Busy with another job",
  NO_LOCATION: "Hasn't shared a location",
  LOCATION_TOO_OLD: "Location is out of date",
  TOO_FAR: "Too far from the pickup"
};

// Unknown codes are shown as they are, so nothing is ever hidden
export function describeReason(code) {
  return REASONS[code] ?? code;
}