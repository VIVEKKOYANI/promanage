
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

import {
  createCommentSchema,
  updateCommentSchema
} from "../validators/comment.validator.js";

import {
  createComment,
  getCommentsByTask,
  updateComment,
  deleteComment
} from "../services/comment.service.js";

import {AppError} from "../utils/AppError.js";

/**
 * Create Comment Controller
 */
export const createCommentController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;

  const validationResult = createCommentSchema.safeParse(
    req.body
  );

  if (!validationResult.success) {
    throw new AppError("Validation failed", 400);
  }

  const comment = await createComment(
    organizationId,
    userId,
    role,
    validationResult.data
  );

  res.status(201).json({
    success: true,
    message: "Comment created successfully",
    data: comment
  });
};

/**
 * Get Comments By Task Controller
 */
export const getCommentsByTaskController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;

  const taskId = req.params.taskId;

  if (typeof taskId !== "string") {
    throw new AppError("Invalid task ID", 400);
  }

  const comments = await getCommentsByTask(
    organizationId,
    taskId,
    userId,
    role
  );

  res.status(200).json({
    success: true,
    message: "Comments fetched successfully",
    data: comments
  });
};

/**
 * Update Comment Controller
 */
export const updateCommentController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;

  const commentId = req.params.id;

  if (typeof commentId !== "string") {
    throw new AppError("Invalid comment ID", 400);
  }

  const validationResult = updateCommentSchema.safeParse(
    req.body
  );

  if (!validationResult.success) {
    throw new AppError("Validation failed", 400);
  }

  const comment = await updateComment(
    organizationId,
    commentId,
    userId,
    role,
    validationResult.data
  );

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: comment
  });
};

/**
 * Delete Comment Controller
 */
export const deleteCommentController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;

  const commentId = req.params.id;

  if (typeof commentId !== "string") {
    throw new AppError("Invalid comment ID", 400);
  }

  await deleteComment(
    organizationId,
    commentId,
    userId,
    role
  );

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully"
  });
};
