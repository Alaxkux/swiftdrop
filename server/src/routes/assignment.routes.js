// File: server/src/routes/assignment.routes.js
// Routes where a rider answers an offer. Requires login AND the RIDER role.

import { Router } from "express";
import { respond } from "../controllers/assignment.controller.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { respondSchema } from "../validators/assignment.validators.js";

const router = Router();

router.use(requireAuth, requireRole("RIDER"));

router.post("/:id/respond", validate(respondSchema), respond);

export default router;