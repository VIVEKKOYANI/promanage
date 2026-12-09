
import { Router } from "express";

import {
  getProjects,
  createProjectController,
  updateProjectController,
  deleteProjectController,
  getProjectByIdController
} from "../controllers/project.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";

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

// Create project - Admin and Manager only
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  createProjectController
);

/**
 * Update Project
 *
 * Admin and Manager can update projects.
 */
router.patch(
  "/:id",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  updateProjectController
);

/**
 * Delete Project
 *
 * Admin and Manager can delete projects.
 */
router.delete(
  "/:id",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  deleteProjectController
);

/**
 * Get Single Project
 *
 * Returns project details by ID.
 */
router.get(
  "/:id",
  authenticate,
  requireTenant,
  getProjectByIdController
);

export default router;
