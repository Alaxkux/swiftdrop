// File: server/src/controllers/rider.controller.js
// Handles requests and responses for rider routes.

import {
  getRiderProfile,
  updateRiderProfile,
  setAvailability,
  updateLocation
} from "../services/rider.service.js";
import { notifyLocation } from "../realtime/notify.js";

// GET /api/v1/rider/profile
export async function getMyProfile(req, res) {
  // req.user.id comes from the verified token, NOT from the URL
  const profile = await getRiderProfile(req.user.id);

  res.status(200).json({ success: true, data: { profile } });
}

// PATCH /api/v1/rider/profile
export async function updateMyProfile(req, res) {
  const profile = await updateRiderProfile(req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated",
    data: { profile }
  });
}

// PATCH /api/v1/rider/availability
export async function updateAvailability(req, res) {
  const profile = await setAvailability(req.user.id, req.body.isAvailable);

  res.status(200).json({
    success: true,
    message: profile.isAvailable ? "You are now online" : "You are now offline",
    data: { profile }
  });
}

// POST /api/v1/rider/location
export async function shareLocation(req, res) {
  const location = await updateLocation(req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: "Location updated",
    data: { location }
  });

  // Ring the owners of any delivery this rider is carrying (nothing is sent if there is none)
  notifyLocation(req.user.id);
}