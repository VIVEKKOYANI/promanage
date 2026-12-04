
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { getProjectsByOrganization } from "../services/project.service.js";

/**
 * Get Projects Controller
 *
 * Returns projects belonging only to
 * the authenticated user's organization.
 */
export const getProjects = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;

  const projects = await getProjectsByOrganization(organizationId);

  res.status(200).json({
    success: true,
    message: "Projects retrieved successfully",
    data: {
      projects,
      count: projects.length
    }
  });
};
