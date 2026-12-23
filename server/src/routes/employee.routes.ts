import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import { createEmployeeController } from "../controllers/employee.controller.js";

const router = Router();

/**
 * Create Employee
 *
 * Only Admin can create employees.
 */
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  createEmployeeController
);

export default router;