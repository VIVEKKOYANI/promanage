import mongoose from "mongoose";

import ActivityLog, {
  ActivityAction,
  ActivityResource
} from "../models/ActivityLog.js";

import User from "../models/User.js";

import { AppError } from "../utils/AppError.js";

import { ActivityLogQueryInput } from "../validators/activityLog.validator.js";

interface CreateActivityLogInput {
  organizationId: string;
  userId: string;
  action: ActivityAction;
  resource: ActivityResource;
  resourceId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Create Activity Log
 *
 * Internal service only.
 * Never store passwords, tokens or secrets in metadata.
 */
export const createActivityLog = async (
  input: CreateActivityLogInput
) => {
  const {
    organizationId,
    userId,
    action,
    resource,
    resourceId,
    description,
    metadata,
    ipAddress,
    userAgent
  } = input;

  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  if (
    resourceId &&
    !mongoose.Types.ObjectId.isValid(resourceId)
  ) {
    throw new AppError("Invalid resource ID", 400);
  }

  const activeUser = await User.exists({
    _id: userId,
    organizationId,
    isActive: true
  });

  if (!activeUser) {
    throw new AppError("User not found in your organization", 404);
  }

  return ActivityLog.create({
    organizationId: new mongoose.Types.ObjectId(organizationId),
    user: new mongoose.Types.ObjectId(userId),
    action,
    resource,
    resourceId: resourceId
      ? new mongoose.Types.ObjectId(resourceId)
      : undefined,
    description,
    metadata: metadata ?? {},
    ipAddress,
    userAgent
  });
};

/**
 * Get Activity Logs
 *
 * Admin/Manager: all organization logs.
 * Employee: only their own logs.
 */
export const getActivityLogs = async (
  organizationId: string,
  userId: string,
  role: "admin" | "manager" | "employee",
  query: ActivityLogQueryInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const filter: Record<string, unknown> = {
    organizationId: new mongoose.Types.ObjectId(organizationId)
  };

  // Employees can only see their own activity logs.
  if (role === "employee") {
    filter.user = new mongoose.Types.ObjectId(userId);
  } else if (query.user) {
    filter.user = new mongoose.Types.ObjectId(query.user);
  }

  if (query.action) {
    filter.action = query.action;
  }

  if (query.resource) {
    filter.resource = query.resource;
  }

  const skip = (query.page - 1) * query.limit;

  const sortOrder = query.sortOrder === "asc" ? 1 : -1;

  const [logs, totalLogs] = await Promise.all([
    ActivityLog.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .lean(),

    ActivityLog.countDocuments(filter)
  ]);

  return {
    logs,

    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalLogs,
      totalPages: Math.ceil(totalLogs / query.limit),
      hasNextPage: query.page * query.limit < totalLogs,
      hasPreviousPage: query.page > 1
    }
  };
};

/**
 * Get Single Activity Log
 */
export const getActivityLogById = async (
  organizationId: string,
  userId: string,
  role: "admin" | "manager" | "employee",
  logId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(logId)) {
    throw new AppError("Invalid activity log ID", 400);
  }

  const filter: Record<string, unknown> = {
    _id: logId,
    organizationId
  };

  if (role === "employee") {
    filter.user = userId;
  }

  const log = await ActivityLog.findOne(filter)
    .populate("user", "name email role")
    .lean();

  if (!log) {
    throw new AppError("Activity log not found", 404);
  }

  return log;
};