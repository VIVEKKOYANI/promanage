import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import { createTeamController } from "../controllers/team.controller.js";

const router = Router();

/**
 * Create Team
 *
 * Only Admin can create teams.
 */
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin"),
  createTeamController
);

export default router;