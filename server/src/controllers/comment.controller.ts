
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

import {
  createCommentSchema
} from "../validators/comment.validator.js";

import {
  createComment,
  getCommentsByTask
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
