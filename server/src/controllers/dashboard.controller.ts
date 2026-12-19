import { Request, Response } from "express";

import { getDashboard } from "../services/dashboard.service.js";

import { AppError } from "../utils/AppError.js";

interface AuthenticatedDashboardRequest extends Request {
  user?: {
    id: string;
    organizationId: string;
    role: "admin" | "manager" | "employee";
  };
}

/**
 * Get Dashboard Controller
 */
export const getDashboardController = async (
  req: AuthenticatedDashboardRequest,
  res: Response
): Promise<void> => {
  const user = req.user;

  if (!user) {
    throw new AppError("Authentication required", 401);
  }

  const dashboard = await getDashboard(
    user.organizationId,
    user.id,
    user.role
  );

  res.status(200).json({
    success: true,
    message: "Dashboard fetched successfully",
    data: dashboard
  });
};