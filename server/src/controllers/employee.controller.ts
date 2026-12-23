import type { Response } from "express";

import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { createEmployee, getEmployeesByOrganization, updateEmployee } from "../services/employee.service.js";
import { createEmployeeSchema, updateEmployeeSchema } from "../validators/employee.validator.js";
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

/**
 * Get Employees Controller
 */
export const getEmployeesController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const employees = await getEmployeesByOrganization(
    req.user!.organizationId
  );

  res.status(200).json({
    success: true,
    message: "Employees fetched successfully",
    data: {
      employees,
      count: employees.length
    }
  });
};

/**
 * Update Employee Controller
 */
export const updateEmployeeController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = updateEmployeeSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const employee = await updateEmployee(
    req.user!.organizationId,
    req.params.id as string,
    validation.data
  );

  res.status(200).json({
    success: true,
    message: "Employee updated successfully",
    data: {
      employee
    }
  });
};
