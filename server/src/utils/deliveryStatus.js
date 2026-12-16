// File: server/src/utils/deliveryStatus.js
// The ONE place that says how a delivery is allowed to move between statuses.
// Think of it as a board game with one-way arrows.

import AppError from "./AppError.js";

// "From this status, you may move to ANY of these"
export const ALLOWED_TRANSITIONS = {
  PENDING: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["ACCEPTED", "PENDING", "CANCELLED"], // back to PENDING if the rider declines or the offer expires
  ACCEPTED: ["PICKED_UP", "PENDING", "CANCELLED"], // PENDING = an admin took the rider off the job
  PICKED_UP: ["IN_TRANSIT", "FAILED"],
  IN_TRANSIT: ["DELIVERED", "FAILED"],
  FAILED: ["RETURNED"],
  // Finished statuses: nothing can follow them
  DELIVERED: [],
  CANCELLED: [],
  RETURNED: []
};

// Returns true or false
export function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] ?? []).includes(to);
}

// Throws a 409 error if the move is not allowed
export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw new AppError(`A delivery cannot move from ${from} to ${to}`, 409);
  }
}