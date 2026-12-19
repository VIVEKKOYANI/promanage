import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import {
  getActivityLogsController,
  getActivityLogByIdController
} from "../controllers/activityLog.controller.js";

const router = Router();

router.use(authenticate);
router.use(requireTenant);

// Get activity logs with pagination and filters.
router.get("/", getActivityLogsController);

// Get one activity log.
router.get("/:id", getActivityLogByIdController);

export default router;