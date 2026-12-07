import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import { createManagerController } from "../controllers/user.controller.js";

const router = Router();

/**
 * Create Manager
 *
 * Only Admin can create managers.
 */
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin"),
  createManagerController
);

export default router;