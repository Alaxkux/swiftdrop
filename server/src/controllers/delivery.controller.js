// File: server/src/controllers/delivery.controller.js
// Handles requests and responses for delivery routes.

import { createDelivery, listDeliveries, getDeliveryById } from "../services/delivery.service.js";
import { getPagination } from "../utils/pagination.js";
import { notifyDelivery } from "../realtime/notify.js";

// POST /api/v1/deliveries
export async function create(req, res) {
  // req.user comes from the verified token; req.body was cleaned by the validator
  const delivery = await createDelivery(req.user, req.body);

  res.status(201).json({
    success: true,
    message: "Delivery created",
    data: { delivery }
  });

  // Tell the admins (and the owner's other open pages) that there's a new delivery
  notifyDelivery(delivery.id);
}

// GET /api/v1/deliveries?page=1&limit=20
export async function list(req, res) {
  const { page, limit } = getPagination(req.query);
  const result = await listDeliveries(req.user, { page, limit });

  res.status(200).json({ success: true, data: result });
}

// GET /api/v1/deliveries/:id
export async function getOne(req, res) {
  const delivery = await getDeliveryById(req.user, req.params.id);

  res.status(200).json({ success: true, data: { delivery } });
}