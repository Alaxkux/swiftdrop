// File: server/src/routes/payment.routes.js
// Payment routes for customers and businesses. (The webhook is mounted separately in app.js.)

import { Router } from "express";
import { initialize, verify, forDelivery } from "../controllers/payment.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { initializeSchema } from "../validators/payment.validators.js";

const router = Router();

router.use(requireAuth, requireRole("CUSTOMER", "BUSINESS"));

router.post("/initialize", validate(initializeSchema), initialize);
router.get("/verify/:reference", verify);
router.get("/delivery/:deliveryId", forDelivery);

export default router;