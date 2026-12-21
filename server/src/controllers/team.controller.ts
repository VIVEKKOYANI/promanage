import type { Response } from "express";

import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { createTeam } from "../services/team.service.js";
import { createTeamSchema } from "../validators/team.validator.js";
import {AppError} from "../utils/AppError.js";

/**
 * Create Team Controller
 *
 * Only an authenticated admin can create
 * a team inside their organization.
 */
export const createTeamController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = createTeamSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const organizationId = req.user!.organizationId;

  const team = await createTeam(
    organizationId,
    req.user!.id,
    validation.data
  );

  res.status(201).json({
    success: true,
    message: "Team created successfully",
    data: {
      team
    }
  });
};