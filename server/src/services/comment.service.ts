import mongoose from "mongoose";

import Comment from "../models/Comment.js";
import Task from "../models/Task.js";

import { AppError } from "../utils/AppError.js";

import {
  CreateCommentInput,
  UpdateCommentInput,
} from "../validators/comment.validator.js";
import { createActivityLog } from "./activityLog.service.js";

type UserRole = "admin" | "manager" | "employee";

/**
 * Create Comment Service
 *
 * Creates a comment on an existing task.
 * Employees can comment only on their assigned tasks.
 */

export const createComment = async (
  organizationId: string,
  userId: string,
  role: UserRole,
  input: CreateCommentInput,
) => {
  // Validate Organization ID
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  // Validate User ID
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Validate Task ID
  if (!mongoose.Types.ObjectId.isValid(input.task)) {
    throw new AppError("Invalid task ID", 400);
  }

  // Verify task belongs to the user's organization.
  const taskFilter: Record<string, unknown> = {
    _id: input.task,
    organizationId,
    isDeleted: { $ne: true },
  };

  // Employees can comment only on their assigned tasks.
  if (role === "employee") {
    taskFilter.assignee = new mongoose.Types.ObjectId(userId);
  }

  const task = await Task.findOne(taskFilter);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  // Create comment using authenticated user details.
  const comment = await Comment.create({
    task: task._id,
    user: new mongoose.Types.ObjectId(userId),
    organizationId: new mongoose.Types.ObjectId(organizationId),
    message: input.message,
  });

  await createActivityLog({
    organizationId,
    userId,
    action: "create",
    resource: "comment",
    resourceId: comment._id.toString(),
    description: `Added a comment to task "${task.title}"`,
    metadata: {
      taskId: task._id.toString(),
    },
  });

  return comment;
};

/**
 * Get Comments By Task Service
 *
 * Fetches all comments for a specific task.
 * Employees can only view comments on their assigned tasks.
 */

export const getCommentsByTask = async (
  organizationId: string,
  taskId: string,
  userId: string,
  role: UserRole,
) => {
  // Validate Organization ID
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  // Validate Task ID
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError("Invalid task ID", 400);
  }

  // Validate User ID
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Verify task access
  const taskFilter: Record<string, unknown> = {
    _id: taskId,
    organizationId,
    isDeleted: { $ne: true },
  };

  if (role === "employee") {
    taskFilter.assignee = new mongoose.Types.ObjectId(userId);
  }

  const task = await Task.findOne(taskFilter).select("_id");

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  // Fetch task comments
  const comments = await Comment.find({
    task: task._id,
    organizationId,
    isDeleted: { $ne: true },
  })
    .populate("user", "name email")
    .sort({ createdAt: 1 })
    .lean();

  return comments;
};

/**
 * Update Comment Service
 *
 * Admin and Manager can update comments
 * within their organization.
 * Employees can update only their own comments.
 */

export const updateComment = async (
  organizationId: string,
  commentId: string,
  userId: string,
  role: UserRole,
  input: UpdateCommentInput,
) => {
  // Validate IDs
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new AppError("Invalid comment ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Organization-level access
  const filter: Record<string, unknown> = {
    _id: commentId,
    organizationId,
    isDeleted: { $ne: true },
  };

  // Employees can update only their own comments.
  if (role === "employee") {
    filter.user = new mongoose.Types.ObjectId(userId);
  }

  const comment = await Comment.findOneAndUpdate(
    filter,
    {
      $set: {
        message: input.message,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate("user", "name email");

  if (!comment) {
    throw new AppError("Comment not found", 404);
  }

  await createActivityLog({
    organizationId,
    userId,
    action: "update",
    resource: "comment",
    resourceId: comment._id.toString(),
    description: "Updated a task comment",
    metadata: {
      taskId: comment.task.toString(),
    },
  });

  return comment;
};

/**
 * Delete Comment Service
 *
 * Soft deletes a comment.
 * Admin and Manager can delete comments
 * within their organization.
 * Employees can delete only their own comments.
 */

export const deleteComment = async (
  organizationId: string,
  commentId: string,
  userId: string,
  role: UserRole,
) => {
  // Validate IDs
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new AppError("Invalid comment ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Organization-level access
  const filter: Record<string, unknown> = {
    _id: commentId,
    organizationId,
    isDeleted: { $ne: true },
  };

  // Employees can delete only their own comments.
  if (role === "employee") {
    filter.user = new mongoose.Types.ObjectId(userId);
  }

  const comment = await Comment.findOneAndUpdate(
    filter,
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!comment) {
    throw new AppError("Comment not found", 404);
  }

  await createActivityLog({
    organizationId,
    userId,
    action: "delete",
    resource: "comment",
    resourceId: comment._id.toString(),
    description: "Deleted a task comment",
    metadata: {
      taskId: comment.task.toString(),
    },
  });

  return comment;
};
