import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import {AppError} from "../utils/AppError.js";

import type { CreateEmployeeInput } from "../validators/employee.validator.js";

/**
 * Create Employee Service
 *
 * Creates an employee account inside
 * the authenticated admin's organization.
 */
export const createEmployee = async (
  organizationId: string,
  input: CreateEmployeeInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  const organizationObjectId =
    new mongoose.Types.ObjectId(organizationId);

  const existingUser = await User.findOne({
    email: input.email
  }).select("_id");

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const employee = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: "employee",
    organizationId: organizationObjectId,
    isActive: true
  });

  return {
    id: employee._id.toString(),
    name: employee.name,
    email: employee.email,
    role: employee.role,
    organizationId: employee.organizationId.toString()
  };
};