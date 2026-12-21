
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import {AppError} from "../utils/AppError.js";

import { CreateManagerInput } from "../validators/user.validator.js";
import { createActivityLog } from "./activityLog.service.js";

/**
 * Create Manager Service
 *
 * Creates a manager account inside
 * the authenticated admin's organization.
 */
export const createManager = async (
  organizationId: string,
  userId: string,
  input: CreateManagerInput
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

  const manager = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: "manager",
    organizationId: organizationObjectId,
    isActive: true
  });

  await createActivityLog({
  organizationId,
  userId,
  action: "create",
  resource: "user",
  resourceId: manager._id.toString(),
  description: `Created manager "${manager.name}"`,
  metadata: {
    role: manager.role,
    email: manager.email
  }
});

  return {
    id: manager._id.toString(),
    name: manager.name,
    email: manager.email,
    role: manager.role,
    organizationId: manager.organizationId.toString()
  };
};
