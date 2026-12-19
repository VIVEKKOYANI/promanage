import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import {
  getDashboardController
} from "../controllers/dashboard.controller.js";

const router = Router();

// Authentication required.
router.use(authenticate);

// Organization context required.
router.use(requireTenant);

// Role-based dashboard.
router.get("/", getDashboardController);

export default router;