// File: server/src/routes/auth.routes.js
// Connects URLs to controllers, with the right guards in front.

import { Router } from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter.js";
import { registerSchema, loginSchema } from "../validators/auth.validators.js";

const router = Router();

// Public routes. Order matters: limiter first, then validation, then the controller.
router.post("/register", registerLimiter, validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);

// Protected route: must be logged in
router.get("/me", requireAuth, me);

// (The temporary /admin-check route has been removed. Real admin routes live in admin.routes.js)

export default router;