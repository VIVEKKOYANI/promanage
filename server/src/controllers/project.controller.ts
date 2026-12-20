
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

import {
  getProjectsByOrganization,
  createProject,
  updateProject,
  deleteProject,
  getProjectById
} from "../services/project.service.js";

import { createProjectSchema, updateProjectSchema } from "../validators/project.validator.js";

import {AppError} from "../utils/AppError.js";

/**
 * Get Projects Controller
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

/**
 * Create Project Controller
 */
export const createProjectController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = createProjectSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const organizationId = req.user!.organizationId;

  const project = await createProject(
    organizationId,
    req.user!.id,
    validation.data
  );

  res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: {
      project
    }
  });
};

/**
 * Update Project Controller
 *
 * Updates an existing project.
 */
export const updateProjectController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = updateProjectSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const organizationId = req.user!.organizationId;
  const projectId = req.params.id;

  if (typeof projectId !== "string") {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await updateProject(
    organizationId,
    req.user!.id,
    projectId,
    validation.data
  );

  res.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: {
      project
    }
  });
};

/**
 * Delete Project Controller
 *
 * Soft deletes an existing project.
 */
export const deleteProjectController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const projectId = req.params.id;

  if (typeof projectId !== "string") {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await deleteProject(
    organizationId,
    req.user!.id,
    projectId
  );

  res.status(200).json({
    success: true,
    message: "Project deleted successfully",
    data: {
      project
    }
  });
};

/**
 * Get Single Project Controller
 *
 * Returns project details by ID.
 */
export const getProjectByIdController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const projectId = req.params.id;

  if (typeof projectId !== "string") {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await getProjectById(
    organizationId,
    projectId
  );

  res.status(200).json({
    success: true,
    data: {
      project
    }
  });
};