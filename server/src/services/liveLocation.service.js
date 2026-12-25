// File: server/src/services/liveLocation.service.js
// What a customer may see of the rider's position. This function does NOT check who is asking:
// the controller proves the delivery belongs to them first.

import { z } from "zod";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { isOnTheWay } from "../utils/liveTracking.js";

export async function getRiderLiveLocation(deliveryId) {
  // A badly formed id would make the database complain, so we answer 404 right away
  if (!z.uuid().safeParse(deliveryId).success) {
    throw new AppError("Delivery not found", 404);
  }

  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: {
      status: true,
      locations: { where: { type: "PICKUP" }, select: { latitude: true, longitude: true } },
      // The rider who accepted this delivery
      assignments: {
        where: { status: "ACCEPTED" },
        take: 1,
        select: {
          rider: {
            select: {
              vehicleType: true,
              lastLatitude: true,
              lastLongitude: true,
              lastLocationAt: true,
              user: { select: { name: true } }
            }
          }
        }
      }
    }
  });

  if (!delivery) throw new AppError("Delivery not found", 404);

  // The pickup point, if it has coordinates
  const place = delivery.locations[0];
  const pickup =
    place && place.latitude !== null && place.longitude !== null
      ? { latitude: place.latitude, longitude: place.longitude }
      : null;

  const onTheWay = isOnTheWay(delivery.status);
  const rider = delivery.assignments[0]?.rider;
  const hasLocation = rider && rider.lastLatitude !== null && rider.lastLongitude !== null && rider.lastLocationAt;

  return {
    status: delivery.status,
    onTheWay,
    pickup,
    // The rider's position is ONLY included while the package is on the way.
    // Customers get a first name and a vehicle type. Never a phone number or full name.
    rider:
      onTheWay && hasLocation
        ? {
            latitude: rider.lastLatitude,
            longitude: rider.lastLongitude,
            recordedAt: rider.lastLocationAt,
            vehicleType: rider.vehicleType,
            firstName: rider.user.name.split(" ")[0]
          }
        : null
  };
}