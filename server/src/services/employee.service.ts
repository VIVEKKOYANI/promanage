
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

import type {
  CreateEmployeeInput,
  UpdateEmployeeInput
} from "../validators/employee.validator.js";

/**
 * Create Employee Service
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

  const hashedPassword = await bcrypt.hash(
    input.password,
    12
  );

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

/**
 * Get Employees By Organization
 */
export const getEmployeesByOrganization = async (
  organizationId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  const employees = await User.find({
    organizationId: new mongoose.Types.ObjectId(organizationId),
    role: "employee"
  })
    .select("name email role organizationId isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return employees;
};

/**
 * Update Employee Service
 *
 * Updates an employee inside the same organization.
 */
export const updateEmployee = async (
  organizationId: string,
  employeeId: string,
  input: UpdateEmployeeInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(employeeId)) {
    throw new AppError("Invalid employee ID", 400);
  }

  const employee = await User.findOne({
    _id: employeeId,
    organizationId: new mongoose.Types.ObjectId(organizationId),
    role: "employee"
  });

  if (!employee) {
    throw new AppError("Employee not found", 404);
  }

  if (input.email) {
    const existingUser = await User.findOne({
      email: input.email,
      _id: { $ne: employee._id }
    }).select("_id");

    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }
  }

  if (input.name !== undefined) {
    employee.name = input.name;
  }

  if (input.email !== undefined) {
    employee.email = input.email;
  }

  if (input.isActive !== undefined) {
    employee.isActive = input.isActive;
  }

  await employee.save();

  return {
    id: employee._id.toString(),
    name: employee.name,
    email: employee.email,
    role: employee.role,
    organizationId: employee.organizationId.toString(),
    isActive: employee.isActive
  };
};
