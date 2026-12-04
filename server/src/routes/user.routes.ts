
import { Router, Response } from "express";
import {
  authenticate,
  AuthenticatedRequest
} from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

const router = Router();

/**
 * Protected Profile Route
 *
 * Accessible only to authenticated users.
 */
router.get(
  "/profile",
  authenticate,
  requireTenant,
  (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json({
      success: true,
      message: "Authenticated successfully",
      data: {
        user: req.user
      }
    });
  }
);

export default router;
