// File: server/src/routes/rider.routes.js
// Rider-only routes. Every route here requires login AND the RIDER role.

import { Router } from "express";
import {
  getMyProfile,
  updateMyProfile,
  updateAvailability,
  shareLocation
} from "../controllers/rider.controller.js";
import { listMyAssignments } from "../controllers/assignment.controller.js";
import { updateProgress } from "../controllers/progress.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { locationLimiter } from "../middleware/rateLimiter.js";
import {
  updateRiderProfileSchema,
  availabilitySchema,
  locationSchema
} from "../validators/rider.validators.js";
import { updateProgressSchema } from "../validators/progress.validators.js";

const router = Router();

// Applies both guards to every route below, so we can't forget one
router.use(requireAuth, requireRole("RIDER"));

router.get("/profile", getMyProfile);
router.patch("/profile", validate(updateRiderProfileSchema), updateMyProfile);
router.patch("/availability", validate(availabilitySchema), updateAvailability);
router.post("/location", locationLimiter, validate(locationSchema), shareLocation);
router.get("/assignments", listMyAssignments);
router.patch("/deliveries/:id/status", validate(updateProgressSchema), updateProgress);

export default router;