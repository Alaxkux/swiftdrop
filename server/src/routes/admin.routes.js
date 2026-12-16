// File: server/src/routes/admin.routes.js
// Admin-only routes. Everything here requires login AND the ADMIN role.

import { Router } from "express";
import { getUsers, getDeliveryCandidates } from "../controllers/admin.controller.js";
import { assignDelivery, expireOffers } from "../controllers/assignment.controller.js";
import {
  listDeliveries,
  getDelivery,
  cancel,
  returnDelivery,
  release,
  reassign
} from "../controllers/adminDelivery.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { assignDeliverySchema } from "../validators/assignment.validators.js";
import {
  cancelSchema,
  releaseSchema,
  reassignSchema,
  returnSchema
} from "../validators/adminDelivery.validators.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

// People
router.get("/users", getUsers);

// Looking at deliveries
router.get("/deliveries", listDeliveries);
router.get("/deliveries/:id", getDelivery);
router.get("/deliveries/:id/candidates", getDeliveryCandidates);

// Acting on deliveries
router.post("/deliveries/:id/assign", validate(assignDeliverySchema), assignDelivery);
router.patch("/deliveries/:id/cancel", validate(cancelSchema), cancel);
router.patch("/deliveries/:id/return", validate(returnSchema), returnDelivery);
router.post("/deliveries/:id/release", validate(releaseSchema), release);
router.post("/deliveries/:id/reassign", validate(reassignSchema), reassign);

// Housekeeping
router.post("/assignments/expire-stale", expireOffers);

export default router;