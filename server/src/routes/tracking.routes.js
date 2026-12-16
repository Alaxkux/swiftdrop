// File: server/src/routes/tracking.routes.js
// PUBLIC tracking. No login needed, so it's rate limited.

import { Router } from "express";
import { trackPublic } from "../controllers/tracking.controller.js";
import { trackingLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.get("/:trackingNumber", trackingLimiter, trackPublic);

export default router;