// File: server/src/services/tracking.service.js
// Status-based tracking: what a customer (or anyone with a tracking number) can see.

import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { getDeliveryById } from "./delivery.service.js";
import { getPublicLabel, buildPublicTimeline } from "../utils/publicStatus.js";

// Our tracking numbers look like SD-20261214-K7M2QX. Anything else can't exist,
// so we reject it without even asking the database.
const TRACKING_PATTERN = /^SD-\d{8}-[A-Z0-9]{6}$/;

// Builds the customer-friendly view (shared by the public and the owner endpoints)
function buildTrackingView(delivery) {
  const pickup = delivery.locations.find((place) => place.type === "PICKUP");
  const destination = delivery.locations.find((place) => place.type === "DESTINATION");

  return {
    trackingNumber: delivery.trackingNumber,
    status: delivery.status,
    statusLabel: getPublicLabel(delivery.status),
    // CITY names only. The public view never shows street addresses.
    from: pickup?.city ?? null,
    to: destination?.city ?? null,
    lastUpdated: delivery.updatedAt,
    timeline: buildPublicTimeline(delivery.statusHistory)
  };
}

// Anyone with the tracking number (no login needed)
export async function trackByTrackingNumber(rawNumber) {
  const trackingNumber = String(rawNumber).trim().toUpperCase();

  if (!TRACKING_PATTERN.test(trackingNumber)) {
    throw new AppError("Tracking number not found", 404);
  }

  const delivery = await prisma.delivery.findUnique({
    where: { trackingNumber },
    // We only load what the public view needs. Names, phones and riders are never fetched.
    select: {
      trackingNumber: true,
      status: true,
      updatedAt: true,
      locations: { select: { type: true, city: true } },
      statusHistory: { select: { status: true, createdAt: true }, orderBy: { createdAt: "asc" } }
    }
  });

  // Same message whether the number is badly formed or simply doesn't exist
  if (!delivery) throw new AppError("Tracking number not found", 404);

  return buildTrackingView(delivery);
}

// The owner (customer or business) gets the same view plus their own details
export async function getTrackingForOwner(user, deliveryId) {
  // getDeliveryById already checks the id format AND that the delivery belongs to this user
  const delivery = await getDeliveryById(user, deliveryId);

  const place = (type) => {
    const found = delivery.locations.find((item) => item.type === type);
    return found ? { address: found.address, city: found.city, state: found.state } : null;
  };

  return {
    ...buildTrackingView(delivery),
    recipientName: delivery.recipientName,
    pickup: place("PICKUP"),
    destination: place("DESTINATION")
  };
}