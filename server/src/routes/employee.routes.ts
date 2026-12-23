import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import { createEmployeeController, getEmployeesController, updateEmployeeController } from "../controllers/employee.controller.js";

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

/**
 * Get All Employees
 *
 * Admin and Manager can view employees.
 */
router.get(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  getEmployeesController
);

/**
 * Update Employee
 *
 * Only Admin can update employees.
 */
router.patch(
  "/:id",
  authenticate,
  requireTenant,
  authorizeRoles("admin"),
  updateEmployeeController
);

export default router;