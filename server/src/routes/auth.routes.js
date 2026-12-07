// File: server/src/routes/auth.routes.js
// Connects URLs to controllers, with the right guards in front.

import { Router } from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { registerSchema, loginSchema } from "../validators/auth.validators.js";

const router = Router();

// Public routes (anyone can call them). validate() runs first.
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// Protected route: must be logged in
router.get("/me", requireAuth, me);

// TEMPORARY test route to prove role checks work. We'll delete it later.
router.get("/admin-check", requireAuth, requireRole("ADMIN"), (req, res) => {
  res.status(200).json({ success: true, message: `Welcome, admin ${req.user.name}` });
});

export default router;