// File: server/src/controllers/customer.controller.js
// Handles requests and responses for customer profile routes.

import { getCustomerProfile, updateCustomerProfile } from "../services/customer.service.js";

// GET /api/v1/customers/me
export async function getMyProfile(req, res) {
  // req.user.id comes from the verified token, NOT from the URL
  const profile = await getCustomerProfile(req.user.id);

  res.status(200).json({ success: true, data: { profile } });
}

// PATCH /api/v1/customers/me
export async function updateMyProfile(req, res) {
  const profile = await updateCustomerProfile(req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated",
    data: { profile }
  });
}