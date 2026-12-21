import type { Response } from "express";

import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { createManager } from "../services/user.service.js";
import { createManagerSchema } from "../validators/user.validator.js";
import {AppError} from "../utils/AppError.js";

/**
 * Create Manager Controller
 *
 * Only an authenticated admin can create
 * a manager inside their organization.
 */
export const createManagerController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = createManagerSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const organizationId = req.user!.organizationId;

  const manager = await createManager(
    organizationId,
    req.user!.id,
    validation.data
  );

  res.status(201).json({
    success: true,
    message: "Manager created successfully",
    data: {
      manager
    }
  });
};