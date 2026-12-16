// File: server/src/controllers/tracking.controller.js
// Handles tracking requests (public and for logged-in owners).

import { trackByTrackingNumber, getTrackingForOwner } from "../services/tracking.service.js";

// GET /api/v1/track/:trackingNumber   (public, no login)
export async function trackPublic(req, res) {
  const tracking = await trackByTrackingNumber(req.params.trackingNumber);

  res.status(200).json({ success: true, data: { tracking } });
}

// GET /api/v1/deliveries/:id/tracking   (the delivery's owner only)
export async function trackMine(req, res) {
  const tracking = await getTrackingForOwner(req.user, req.params.id);

  res.status(200).json({ success: true, data: { tracking } });
}