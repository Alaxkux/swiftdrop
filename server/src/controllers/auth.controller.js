// File: server/src/controllers/auth.controller.js
// Controllers only handle the request/response. The thinking happens in the service.
// Express 5 automatically catches errors from async functions, so no try/catch needed.

import { registerUser, loginUser, getCurrentUser } from "../services/auth.service.js";

// POST /api/v1/auth/register
export async function register(req, res) {
  const { user, token } = await registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: { user, token }
  });
}

// POST /api/v1/auth/login
export async function login(req, res) {
  const { user, token } = await loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user, token }
  });
}

// GET /api/v1/auth/me  (req.user was set by requireAuth)
export async function me(req, res) {
  const user = await getCurrentUser(req.user.id);

  res.status(200).json({
    success: true,
    data: { user }
  });
}