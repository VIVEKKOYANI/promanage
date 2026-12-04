
import { Router, Response } from "express";

import {
  authenticate,
  AuthenticatedRequest
} from "../middleware/auth.middleware.js";

import { authorizeRoles } from "../middleware/authorize.middleware.js";

const router = Router();

/**
 * Admin Dashboard Route
 *
 * Only authenticated admins can access this route.
 */
router.get(
  "/dashboard",
  authenticate,
  authorizeRoles("admin"),
  (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      data: {
        user: req.user
      }
    });
  }
);

export default router;
