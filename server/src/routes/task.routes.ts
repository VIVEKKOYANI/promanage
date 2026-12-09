
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";
import { createTaskController } from "../controllers/task.controller.js";

const router = Router();

// Create a new task
router.post(
  "/",
  authenticate,
  requireTenant,
  authorizeRoles("admin", "manager"),
  createTaskController
);

export default router;
