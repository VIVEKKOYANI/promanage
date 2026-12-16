
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { createTaskController, getTasksController, getTaskByIdController, updateTaskController, deleteTaskController } from "../controllers/task.controller.js";

const router = Router();

// Create a new task
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  createTaskController
);

// Get all tasks for the organization
router.get(
  "/",
  authenticate,
  requireTenant,
  getTasksController
);

// Get a single task by ID
router.get(
  "/:id",
  authenticate,
  requireTenant,
  getTaskByIdController
);

// Update an existing task
router.patch(
  "/:id",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager", "employee"),
  updateTaskController
);

// Soft delete a task
router.delete(
  "/:id",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  deleteTaskController
);

export default router;
