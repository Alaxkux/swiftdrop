// File: server/src/controllers/liveLocation.controller.js
// The customer's (or business's) view of where their rider is.

import { getDeliveryById } from "../services/delivery.service.js";
import { getRiderLiveLocation } from "../services/liveLocation.service.js";

// GET /api/v1/deliveries/:id/rider-location
export async function riderLocation(req, res) {
  // FIRST prove this delivery belongs to the person asking (a 404 if not)
  await getDeliveryById(req.user, req.params.id);

  const live = await getRiderLiveLocation(req.params.id);

  // A location must never be stored by a browser or a proxy
  res.set("Cache-Control", "no-store");
  res.status(200).json({ success: true, data: { live } });
}