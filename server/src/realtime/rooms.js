// File: server/src/realtime/rooms.js
// Works out WHO should be told when a delivery changes.
// A pure function (no database, no sockets), so it's easy to test.

// Every admin joins this room
export const ADMIN_ROOM = "role:ADMIN";

// Every user has a private room named after their user id
export const userRoom = (userId) => `user:${userId}`;

// delivery: { customer: { userId }, business: { userId }, assignments: [{ rider: { userId } }] }
// Returns the list of rooms to ring: all admins, the owner, and every rider this delivery was ever offered to
// (the previous rider needs to know when they're taken off a job).
export function roomsForDelivery(delivery) {
  // A Set means nobody is added twice
  const rooms = new Set([ADMIN_ROOM]);

  const ownerId = delivery.customer?.userId ?? delivery.business?.userId;
  if (ownerId) rooms.add(userRoom(ownerId));

  for (const assignment of delivery.assignments ?? []) {
    if (assignment.rider?.userId) rooms.add(userRoom(assignment.rider.userId));
  }

  return [...rooms];
}