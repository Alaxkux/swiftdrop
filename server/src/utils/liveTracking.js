// File: server/src/utils/liveTracking.js
// When may a rider's location be shown to a customer?
// ONLY while the package is with the rider ("on the way").

export const ON_THE_WAY_STATUSES = ["PICKED_UP", "IN_TRANSIT"];

export function isOnTheWay(status) {
  return ON_THE_WAY_STATUSES.includes(status);
}