// File: server/src/controllers/progress.controller.js
// Handles the rider's "update delivery progress" request.

import { updateDeliveryProgress } from "../services/progress.service.js";
import { notifyDelivery } from "../realtime/notify.js";

// PATCH /api/v1/rider/deliveries/:id/status
export async function updateProgress(req, res) {
  const delivery = await updateDeliveryProgress(req.user, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: `Delivery marked as ${delivery.status}`,
    data: { delivery }
  });

  // The customer's page changes the moment the rider taps
  notifyDelivery(delivery.id);
}