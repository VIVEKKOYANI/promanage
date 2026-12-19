import mongoose from "mongoose";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Team from "../models/Team.js";
import User from "../models/User.js";

import { AppError } from "../utils/AppError.js";

type UserRole = "admin" | "manager" | "employee";

type DashboardFilter = Record<string, unknown>;

const validateDashboardRequest = (
  organizationId: string,
  userId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }
};

/**
 * Task Statistics
 */
const getTaskStatistics = async (filter: DashboardFilter) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalTasks,
    todoTasks,
    inProgressTasks,
    reviewTasks,
    completedTasks,
    overdueTasks
  ] = await Promise.all([
    Task.countDocuments(filter),

    Task.countDocuments({
      ...filter,
      status: "todo"
    }),

    Task.countDocuments({
      ...filter,
      status: "in-progress"
    }),

    Task.countDocuments({
      ...filter,
      status: "review"
    }),

    Task.countDocuments({
      ...filter,
      status: "done"
    }),

    Task.countDocuments({
      ...filter,
      status: { $ne: "done" },
      dueDate: { $lt: today }
    })
  ]);

  return {
    totalTasks,
    todoTasks,
    inProgressTasks,
    reviewTasks,
    completedTasks,
    overdueTasks
  };
};

/**
 * Project Statistics
 */
const getProjectStatistics = async (
  filter: DashboardFilter
) => {
  const [
    totalProjects,
    planningProjects,
    activeProjects,
    onHoldProjects,
    completedProjects
  ] = await Promise.all([
    Project.countDocuments(filter),

    Project.countDocuments({
      ...filter,
      status: "planning"
    }),

    Project.countDocuments({
      ...filter,
      status: "active"
    }),

    Project.countDocuments({
      ...filter,
      status: "on-hold"
    }),

    Project.countDocuments({
      ...filter,
      status: "completed"
    })
  ]);

  return {
    totalProjects,
    planningProjects,
    activeProjects,
    onHoldProjects,
    completedProjects
  };
};

/**
 * Recent Tasks
 */
const getRecentTasks = async (
  filter: DashboardFilter,
  limit = 5
) => {
  return Task.find(filter)
    .populate("project", "name status")
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

/**
 * Recent Projects
 */
const getRecentProjects = async (
  filter: DashboardFilter,
  limit = 5
) => {
  return Project.find(filter)
    .populate("manager", "name email")
    .populate("team", "name")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

/**
 * Admin Dashboard
 */
export const getAdminDashboard = async (
  organizationId: string,
  userId: string
) => {
  validateDashboardRequest(organizationId, userId);

  const organizationFilter = {
    organizationId: new mongoose.Types.ObjectId(organizationId)
  };

  const taskFilter = {
    ...organizationFilter,
    isDeleted: { $ne: true }
  };

  const projectFilter = {
    ...organizationFilter,
    isDeleted: { $ne: true }
  };

  const [
    totalEmployees,
    totalManagers,
    totalAdmins,
    totalTeams,
    taskStatistics,
    projectStatistics,
    recentTasks,
    recentProjects
  ] = await Promise.all([
    User.countDocuments({
      ...organizationFilter,
      role: "employee",
      isActive: true
    }),

    User.countDocuments({
      ...organizationFilter,
      role: "manager",
      isActive: true
    }),

    User.countDocuments({
      ...organizationFilter,
      role: "admin",
      isActive: true
    }),

    Team.countDocuments(organizationFilter),

    getTaskStatistics(taskFilter),

    getProjectStatistics(projectFilter),

    getRecentTasks(taskFilter),

    getRecentProjects(projectFilter)
  ]);

  return {
    role: "admin",

    overview: {
      totalEmployees,
      totalManagers,
      totalAdmins,
      totalTeams,
      ...projectStatistics
    },

    tasks: taskStatistics,

    recentTasks,
    recentProjects
  };
};

/**
 * Manager Dashboard
 *
 * Includes projects managed by this manager
 * and projects belonging to teams led by this manager.
 */
export const getManagerDashboard = async (
  organizationId: string,
  userId: string
) => {
  validateDashboardRequest(organizationId, userId);

  const organizationObjectId =
    new mongoose.Types.ObjectId(organizationId);

  const userObjectId =
    new mongoose.Types.ObjectId(userId);

  // Find teams led by this manager.
  const managedTeams = await Team.find({
    organizationId: organizationObjectId,
    teamLead: userObjectId
  })
    .select("_id members")
    .lean();

  const teamIds = managedTeams.map((team) => team._id);

  // Find projects assigned to manager or their teams.
  const projectFilter: DashboardFilter = {
    organizationId: organizationObjectId,
    isDeleted: { $ne: true },
    $or: [
      { manager: userObjectId },
      { team: { $in: teamIds } }
    ]
  };

  const [
    projectIds,
    teamMembers
  ] = await Promise.all([
    Project.find(projectFilter)
      .distinct("_id"),

    Team.distinct("members", {
      organizationId: organizationObjectId,
      _id: { $in: teamIds }
    })
  ]);

  const taskFilter: DashboardFilter = {
    organizationId: organizationObjectId,
    isDeleted: { $ne: true },
    project: { $in: projectIds }
  };

  const projectStatistics = await getProjectStatistics(
    projectFilter
  );

  const [
    taskStatistics,
    recentTasks,
    recentProjects,
    activeTeamMembers
  ] = await Promise.all([
    getTaskStatistics(taskFilter),

    getRecentTasks(taskFilter),

    getRecentProjects(projectFilter),

    User.countDocuments({
      _id: { $in: teamMembers },
      organizationId: organizationObjectId,
      isActive: true
    })
  ]);

  return {
    role: "manager",

    overview: {
      totalTeams: teamIds.length,
      totalTeamMembers: activeTeamMembers,
      ...projectStatistics
    },

    tasks: taskStatistics,

    recentTasks,
    recentProjects
  };
};

/**
 * Employee Dashboard
 *
 * Employees can only see their own assigned tasks.
 */
export const getEmployeeDashboard = async (
  organizationId: string,
  userId: string
) => {
  validateDashboardRequest(organizationId, userId);

  const taskFilter: DashboardFilter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
    assignee: new mongoose.Types.ObjectId(userId),
    isDeleted: { $ne: true }
  };

  const [
    taskStatistics,
    recentTasks
  ] = await Promise.all([
    getTaskStatistics(taskFilter),

    getRecentTasks(taskFilter)
  ]);

  return {
    role: "employee",

    tasks: taskStatistics,

    recentTasks
  };
};

/**
 * Dashboard Dispatcher
 *
 * Returns dashboard according to authenticated user role.
 */
export const getDashboard = async (
  organizationId: string,
  userId: string,
  role: UserRole
) => {
  switch (role) {
    case "admin":
      return getAdminDashboard(organizationId, userId);

    case "manager":
      return getManagerDashboard(organizationId, userId);

    case "employee":
      return getEmployeeDashboard(organizationId, userId);

    default:
      throw new AppError("Invalid user role", 403);
  }
};