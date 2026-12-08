// File: server/src/controllers/admin.controller.js
// Handles requests and responses for admin routes.

import { listUsers } from "../services/admin.service.js";

// GET /api/v1/admin/users?page=1&limit=20
export async function getUsers(req, res) {
  // Query strings arrive as text. Turn them into safe numbers with limits.
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100); // never more than 100

  const result = await listUsers({ page, limit });

  res.status(200).json({ success: true, data: result });
}