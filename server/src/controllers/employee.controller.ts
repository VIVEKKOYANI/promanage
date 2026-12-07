import type { Response } from "express";

import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { createEmployee } from "../services/employee.service.js";
import { createEmployeeSchema } from "../validators/employee.validator.js";
import {AppError} from "../utils/AppError.js";

/**
 * Create Employee Controller
 *
 * Only an authenticated admin can create
 * an employee inside their organization.
 */
export const createEmployeeController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = createEmployeeSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const organizationId = req.user!.organizationId;

  const employee = await createEmployee(
    organizationId,
    validation.data
  );

  res.status(201).json({
    success: true,
    message: "Employee created successfully",
    data: {
      employee
    }
  });
};