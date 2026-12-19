import { Request, Response } from "express";

import { AppError } from "../utils/AppError.js";

import {
  getActivityLogs,
  getActivityLogById
} from "../services/activityLog.service.js";

import {
  activityLogQuerySchema
} from "../validators/activityLog.validator.js";

interface AuthenticatedActivityRequest extends Request {
  user?: {
    id: string;
    organizationId: string;
    role: "admin" | "manager" | "employee";
  };
}

/**
 * Get Activity Logs
 */
export const getActivityLogsController = async (
  req: AuthenticatedActivityRequest,
  res: Response
): Promise<void> => {
  const user = req.user;

  if (!user) {
    throw new AppError("Authentication required", 401);
  }

  const validation = activityLogQuerySchema.safeParse(req.query);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const result = await getActivityLogs(
    user.organizationId,
    user.id,
    user.role,
    validation.data
  );

  res.status(200).json({
    success: true,
    message: "Activity logs fetched successfully",
    data: result
  });
};

/**
 * Get Single Activity Log
 */
export const getActivityLogByIdController = async (
  req: AuthenticatedActivityRequest,
  res: Response
): Promise<void> => {
  const user = req.user;

  if (!user) {
    throw new AppError("Authentication required", 401);
  }

  const logId = req.params.id;

  if (typeof logId !== "string") {
    throw new AppError("Invalid activity log ID", 400);
  }

  const log = await getActivityLogById(
    user.organizationId,
    user.id,
    user.role,
    logId
  );

  res.status(200).json({
    success: true,
    message: "Activity log fetched successfully",
    data: log
  });
};