// File: server/src/routes/customer.routes.js
// Customer-only routes. Every route here requires login AND the CUSTOMER role.

import { Router } from "express";
import { getMyProfile, updateMyProfile } from "../controllers/customer.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { updateCustomerProfileSchema } from "../validators/customer.validators.js";

const router = Router();

// Applies both guards to every route below, so we can't forget one
router.use(requireAuth, requireRole("CUSTOMER"));

router.get("/me", getMyProfile);
router.patch("/me", validate(updateCustomerProfileSchema), updateMyProfile);

export default router;