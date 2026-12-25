// File: server/src/controllers/assignment.controller.js
// Handles requests and responses for offers (admin side and rider side).

import {
  offerDelivery,
  expireStaleOffers,
  listRiderAssignments,
  respondToAssignment
} from "../services/assignment.service.js";
import { notifyAdmins, notifyDelivery } from "../realtime/notify.js";

// POST /api/v1/admin/deliveries/:id/assign   (body optional: { "riderId": "..." })
export async function assignDelivery(req, res) {
  // In Express 5, req.body can be undefined when no body was sent
  const { riderId } = req.body ?? {};
  const assignment = await offerDelivery(req.params.id, riderId);

  res.status(201).json({
    success: true,
    message: "Delivery offered to rider",
    data: { assignment }
  });

  // The rider's dashboard lights up, and the customer and admins refresh
  notifyDelivery(req.params.id);
}

// POST /api/v1/admin/assignments/expire-stale
export async function expireOffers(req, res) {
  const expired = await expireStaleOffers();

  res.status(200).json({ success: true, data: { expired } });

  if (expired > 0) notifyAdmins();
}

// GET /api/v1/rider/assignments
export async function listMyAssignments(req, res) {
  const assignments = await listRiderAssignments(req.user);

  res.status(200).json({ success: true, data: { assignments } });
}

// POST /api/v1/assignments/:id/respond   (body: { "action": "ACCEPT" | "REJECT" })
export async function respond(req, res) {
  const assignment = await respondToAssignment(req.user, req.params.id, req.body.action);

  res.status(200).json({
    success: true,
    message: req.body.action === "ACCEPT" ? "Delivery accepted" : "Delivery declined",
    data: { assignment }
  });

  // The customer, the admins and the rider's other pages all need to know
  notifyDelivery(assignment.delivery.id);
}