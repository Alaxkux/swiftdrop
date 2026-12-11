// File: server/src/routes/admin.routes.js
// Admin-only routes. Everything here requires login AND the ADMIN role.

import { Router } from "express";
import { getUsers, getDeliveryCandidates } from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/users", getUsers);
router.get("/deliveries/:id/candidates", getDeliveryCandidates);

export default router;