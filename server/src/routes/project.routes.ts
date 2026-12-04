
import { Router } from "express";

import { getProjects } from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

const router = Router();

/**
 * Get Organization Projects
 *
 * Only authenticated organization members
 * can access their organization's projects.
 */
router.get(
  "/",
  authenticate,
  requireTenant,
  getProjects
);

export default router;
