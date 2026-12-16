import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskListQuerySchema
} from "../validators/task.validator.js";
import {
  createTask,
  getTasksByOrganization,
  getTaskById,
  updateTask,
  deleteTask,
} from "../services/task.service.js";
import { AppError } from "../utils/AppError.js";

export const createTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const createdBy = req.user!.id;

  const validationResult = createTaskSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw new AppError("Validation failed", 400);
  }

  const task = await createTask(
    organizationId,
    createdBy,
    validationResult.data,
  );

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: {
      task,
    },
  });
};


export const getTasksController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;

  const validationResult = taskListQuerySchema.safeParse(
    req.query
  );

  if (!validationResult.success) {
    throw new AppError("Invalid task query parameters", 400);
  }

  const result = await getTasksByOrganization(
    organizationId,
    userId,
    role,
    validationResult.data
  );

  res.status(200).json({
    success: true,
    message: "Tasks fetched successfully",
    data: result.tasks,
    pagination: result.pagination
  });
};

export const getTaskByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const userId = req.user!.id;
  const role = req.user!.role;
  const taskId = req.params.id;

  if (typeof taskId !== "string") {
    throw new AppError("Invalid task ID", 400);
  }

  const task = await getTaskById(organizationId, taskId, userId, role);

  res.status(200).json({
    success: true,
    data: {
      task,
    },
  });
};

export const updateTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const taskId = req.params.id;

  if (typeof taskId !== "string") {
    throw new AppError("Invalid task ID", 400);
  }

  const validationResult = updateTaskSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw new AppError("Validation failed", 400);
  }

  const task = await updateTask(
    organizationId,
    taskId,
    req.user!.id,
    req.user!.role,
    validationResult.data,
  );

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: {
      task,
    },
  });
};

export const deleteTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  const organizationId = req.user!.organizationId;
  const taskId = req.params.id;

  if (typeof taskId !== "string") {
    throw new AppError("Invalid task ID", 400);
  }

  await deleteTask(
  organizationId,
  taskId,
  req.user!.id,
  req.user!.role
);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
};
