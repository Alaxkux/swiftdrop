// File: server/src/controllers/adminDelivery.controller.js
// Handles requests and responses for admin delivery operations.

import AppError from "../utils/AppError.js";
import { listDeliveriesQuerySchema } from "../validators/adminDelivery.validators.js";
import {
  listAllDeliveries,
  getDeliveryForAdmin,
  cancelDelivery,
  markReturned,
  releaseDelivery,
  reassignDelivery
} from "../services/adminDelivery.service.js";
import { notifyDelivery } from "../realtime/notify.js";

// GET /api/v1/admin/deliveries?status=PENDING&q=SD-2026&page=1&limit=20
export async function listDeliveries(req, res) {
  // In Express 5 req.query can't be replaced, so we check the filters right here
  const parsed = listDeliveriesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, 422);
  }

  const result = await listAllDeliveries(parsed.data);

  res.status(200).json({ success: true, data: result });
}

// GET /api/v1/admin/deliveries/:id
export async function getDelivery(req, res) {
  const delivery = await getDeliveryForAdmin(req.params.id);

  res.status(200).json({ success: true, data: { delivery } });
}

// PATCH /api/v1/admin/deliveries/:id/cancel   { "reason": "..." }
export async function cancel(req, res) {
  const delivery = await cancelDelivery(req.params.id, req.body.reason);

  res.status(200).json({ success: true, message: "Delivery cancelled", data: { delivery } });

  notifyDelivery(delivery.id);
}

// PATCH /api/v1/admin/deliveries/:id/return   { "note": "..." } (note optional)
export async function returnDelivery(req, res) {
  const { note } = req.body ?? {};
  const delivery = await markReturned(req.params.id, note);

  res.status(200).json({ success: true, message: "Delivery marked as returned", data: { delivery } });

  notifyDelivery(delivery.id);
}

// POST /api/v1/admin/deliveries/:id/release   { "reason": "..." }
export async function release(req, res) {
  const delivery = await releaseDelivery(req.params.id, req.body.reason);

  res.status(200).json({ success: true, message: "Delivery released back to the queue", data: { delivery } });

  notifyDelivery(delivery.id);
}

// POST /api/v1/admin/deliveries/:id/reassign   { "reason": "...", "riderId": "..." (optional) }
export async function reassign(req, res) {
  let result;

  try {
    result = await reassignDelivery(req.params.id, req.body);
  } finally {
    // Reassign is two steps. Even if the second one fails, the first one (releasing the rider)
    // already happened, so everyone involved must hear about it either way.
    notifyDelivery(req.params.id);
  }

  res.status(201).json({
    success: true,
    message: "Delivery reassigned",
    data: result
  });
}