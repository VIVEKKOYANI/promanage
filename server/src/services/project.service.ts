import mongoose from "mongoose";

import Project from "../models/Project.js";
import Team from "../models/Team.js";
import User from "../models/User.js";

import { AppError } from "../utils/AppError.js";

import {
  CreateProjectInput,
  UpdateProjectInput
} from "../validators/project.validator.js";

import { createNotification } from "./notification.service.js";

/**
 * Get Projects By Organization
 */
export const getProjectsByOrganization = async (
  organizationId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  const projects = await Project.find({
    organizationId,
    isDeleted: { $ne: true }
  })
    .sort({ createdAt: -1 })
    .lean();

  return projects;
};

/**
 * Create Project
 *
 * Ensures the team and manager belong
 * to the authenticated user's organization.
 *
 * Sends automatic notification to the project manager.
 */
export const createProject = async (
  organizationId: string,
  input: CreateProjectInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  const organizationObjectId =
    new mongoose.Types.ObjectId(organizationId);

  const [team, manager] = await Promise.all([
    Team.findOne({
      _id: input.team,
      organizationId: organizationObjectId
    }),

    User.findOne({
      _id: input.manager,
      organizationId: organizationObjectId,
      role: "manager",
      isActive: true
    })
  ]);

  if (!team) {
    throw new AppError(
      "Team not found in your organization",
      404
    );
  }

  if (!manager) {
    throw new AppError(
      "Active manager not found in your organization",
      404
    );
  }

  const project = await Project.create({
    name: input.name,
    description: input.description,
    organizationId: organizationObjectId,
    team: team._id,
    manager: manager._id,
    status: input.status,
    priority: input.priority,
    startDate: input.startDate,
    deadline: input.deadline
  });

  // Notify the assigned project manager.
  await createNotification(organizationId, {
    recipient: manager._id.toString(),
    message: `You have been assigned to manage project "${project.name}".`,
    type: "project"
  });

  return project;
};

/**
 * Update Project Service
 *
 * Updates a project only within
 * the authenticated user's organization.
 *
 * Sends notification to the project manager.
 */
export const updateProject = async (
  organizationId: string,
  projectId: string,
  input: UpdateProjectInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await Project.findOneAndUpdate(
    {
      _id: projectId,
      organizationId,
      isDeleted: { $ne: true }
    },
    {
      $set: input
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  // Notify the project manager.
  await createNotification(organizationId, {
    recipient: project.manager.toString(),
    message: `Project "${project.name}" has been updated.`,
    type: "project"
  });

  return project.toObject();
};

/**
 * Delete Project Service
 *
 * Soft deletes a project within
 * the authenticated user's organization.
 *
 * Sends notification to the project manager.
 */
export const deleteProject = async (
  organizationId: string,
  projectId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await Project.findOneAndUpdate(
    {
      _id: projectId,
      organizationId,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  // Notify the project manager.
  await createNotification(organizationId, {
    recipient: project.manager.toString(),
    message: `Project "${project.name}" has been deleted.`,
    type: "project"
  });

  return {
    id: project._id.toString(),
    name: project.name,
    isDeleted: project.isDeleted,
    deletedAt: project.deletedAt
  };
};

/**
 * Get Single Project Service
 *
 * Fetches one project within
 * the authenticated user's organization.
 */
export const getProjectById = async (
  organizationId: string,
  projectId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await Project.findOne({
    _id: projectId,
    organizationId,
    isDeleted: { $ne: true }
  })
    .populate("team", "name description")
    .populate("manager", "name email role")
    .lean();

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return project;
};