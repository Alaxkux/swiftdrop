// File: server/src/routes/admin.routes.js
// Admin-only routes. Everything here requires login AND the ADMIN role.

import { Router } from "express";
import { getUsers, getDeliveryCandidates } from "../controllers/admin.controller.js";
import { assignDelivery, expireOffers } from "../controllers/assignment.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { assignDeliverySchema } from "../validators/assignment.validators.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/users", getUsers);
router.get("/deliveries/:id/candidates", getDeliveryCandidates);
router.post("/deliveries/:id/assign", validate(assignDeliverySchema), assignDelivery);
router.post("/assignments/expire-stale", expireOffers);

export default router;