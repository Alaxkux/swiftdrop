// File: server/src/routes/delivery.routes.js
// Delivery routes for customers and businesses.

import { Router } from "express";
import { create, list, getOne } from "../controllers/delivery.controller.js";
import { trackMine } from "../controllers/tracking.controller.js";
import { riderLocation } from "../controllers/liveLocation.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createDeliverySchema } from "../validators/delivery.validators.js";

const router = Router();

// Everything here needs a login AND a customer or business account
router.use(requireAuth, requireRole("CUSTOMER", "BUSINESS"));

router.post("/", validate(createDeliverySchema), create);
router.get("/", list);
router.get("/:id", getOne);
router.get("/:id/tracking", trackMine);
router.get("/:id/rider-location", riderLocation);

export default router;