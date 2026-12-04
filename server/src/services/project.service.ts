
import Project from "../models/Project.js";
import {AppError} from "../utils/AppError.js";

/**
 * Get Projects By Organization
 *
 * Returns projects belonging only to
 * the authenticated user's organization.
 */
export const getProjectsByOrganization = async (
  organizationId: string
) => {
  if (!organizationId) {
    throw new AppError("Organization ID is required", 400);
  }

  const projects = await Project.find({
    organizationId
  })
    .sort({ createdAt: -1 })
    .lean();

  return projects;
};
