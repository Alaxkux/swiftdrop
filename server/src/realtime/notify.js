// File: server/src/realtime/notify.js
// Rings the doorbells. Messages carry NO location data: just "refresh", or "this delivery's rider moved".

import prisma from "../config/db.js";
import { getIo } from "./socket.js";
import { ADMIN_ROOM, roomsForDelivery, userRoom } from "./rooms.js";
import { ON_THE_WAY_STATUSES } from "../utils/liveTracking.js";

// Tell everyone involved in a delivery that it changed
export async function notifyDelivery(deliveryId) {
  try {
    const io = getIo();
    if (!io) return; // the live server isn't running (for example in a test)

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: {
        customer: { select: { userId: true } },
        business: { select: { userId: true } },
        assignments: { select: { rider: { select: { userId: true } } } }
      }
    });
    if (!delivery) return;

    io.to(roomsForDelivery(delivery)).emit("refresh");
  } catch (error) {
    // A live-update problem must NEVER break the request that triggered it
    console.error("Live notification failed:", error);
  }
}

// Tell every admin that something changed
export function notifyAdmins() {
  getIo()?.to(ADMIN_ROOM).emit("refresh");
}

// A rider shared a new position: ring the owners of the deliveries they are carrying right now.
// Only deliveries that are ON THE WAY count, and only the owner and the admins are rung.
export async function notifyLocation(riderUserId) {
  try {
    const io = getIo();
    if (!io) return;

    const deliveries = await prisma.delivery.findMany({
      where: {
        status: { in: ON_THE_WAY_STATUSES },
        assignments: { some: { status: "ACCEPTED", rider: { userId: riderUserId } } }
      },
      select: {
        id: true,
        customer: { select: { userId: true } },
        business: { select: { userId: true } }
      }
    });

    for (const delivery of deliveries) {
      const rooms = [ADMIN_ROOM];

      const ownerId = delivery.customer?.userId ?? delivery.business?.userId;
      if (ownerId) rooms.push(userRoom(ownerId));

      // The message holds only the delivery's id. The page fetches the position through the secure API.
      io.to(rooms).emit("location", { deliveryId: delivery.id });
    }
  } catch (error) {
    console.error("Live location notification failed:", error);
  }
}