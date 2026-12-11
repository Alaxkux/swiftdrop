// File: server/src/controllers/admin.controller.js
// Handles requests and responses for admin routes.

import { listUsers } from "../services/admin.service.js";
import { findCandidatesForDelivery } from "../services/matching.service.js";

// GET /api/v1/admin/users?page=1&limit=20
export async function getUsers(req, res) {
  // Query strings arrive as text. Turn them into safe numbers with limits.
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100); // never more than 100

  const result = await listUsers({ page, limit });

  res.status(200).json({ success: true, data: result });
}

// GET /api/v1/admin/deliveries/:id/candidates
// Shows which riders could take this delivery, ranked, and why the others were excluded
export async function getDeliveryCandidates(req, res) {
  const result = await findCandidatesForDelivery(req.params.id);

  res.status(200).json({ success: true, data: result });
}