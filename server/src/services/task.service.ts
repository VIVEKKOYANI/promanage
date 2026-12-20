import mongoose from "mongoose";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

import { AppError } from "../utils/AppError.js";

import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskListQueryInput
} from "../validators/task.validator.js";

import { createNotification } from "./notification.service.js";
import { createActivityLog } from "./activityLog.service.js";

/**
 * Create Task
 *
 * Validates project and assignee.
 * Automatically notifies the assigned employee.
 */
export const createTask = async (
  organizationId: string,
  createdBy: string,
  input: CreateTaskInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(createdBy)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Verify that the project belongs to this organization.
  const project = await Project.findOne({
    _id: input.project,
    organizationId,
    isDeleted: { $ne: true }
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  // Verify that the assignee is an active employee.
  const assignee = await User.findOne({
    _id: input.assignee,
    organizationId,
    role: "employee",
    isActive: true
  });

  if (!assignee) {
    throw new AppError(
      "Assignee must be an active employee in your organization",
      400
    );
  }

  const task = await Task.create({
    title: input.title,
    description: input.description,
    organizationId,
    project: project._id,
    assignee: assignee._id,
    createdBy,
    priority: input.priority,
    dueDate: input.dueDate
  });

  // Do not notify the creator if they are also the assignee.
  if (assignee._id.toString() !== createdBy) {
    await createNotification(organizationId, {
      recipient: assignee._id.toString(),
      message: `A new task "${task.title}" has been assigned to you.`,
      type: "task"
    });
  }

  await createActivityLog({
  organizationId,
  userId: createdBy,
  action: "create",
  resource: "task",
  resourceId: task._id.toString(),
  description: `Created task "${task.title}"`,
  metadata: {
    projectId: project._id.toString(),
    assigneeId: assignee._id.toString(),
    priority: task.priority
  }
});

  return task;
};

/**
 * Get Tasks By Organization
 *
 * Employees can only see their assigned tasks.
 */
export const getTasksByOrganization = async (
  organizationId: string,
  userId: string,
  role: "admin" | "manager" | "employee",
  query: TaskListQueryInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const {
    page,
    limit,
    status,
    priority,
    project,
    assignee,
    search,
    sortBy,
    sortOrder
  } = query;

  const filter: Record<string, unknown> = {
    organizationId,
    isDeleted: { $ne: true }
  };

  // Employees can only see their assigned tasks.
  if (role === "employee") {
    filter.assignee = new mongoose.Types.ObjectId(userId);
  } else if (assignee) {
    filter.assignee = new mongoose.Types.ObjectId(assignee);
  }

  if (status) filter.status = status;

  if (priority) filter.priority = priority;

  if (project) {
    filter.project = new mongoose.Types.ObjectId(project);
  }

  if (search) {
    filter.title = {
      $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i"
    };
  }

  const sort: Record<string, 1 | -1> = {
    [sortBy]: sortOrder === "asc" ? 1 : -1
  };

  const skip = (page - 1) * limit;

  const [tasks, totalTasks] = await Promise.all([
    Task.find(filter)
      .populate("project", "name status")
      .populate("assignee", "name email")
      .populate("createdBy", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Task.countDocuments(filter)
  ]);

  return {
    tasks,
    pagination: {
      currentPage: page,
      limit,
      totalTasks,
      totalPages: Math.ceil(totalTasks / limit),
      hasNextPage: page * limit < totalTasks,
      hasPreviousPage: page > 1
    }
  };
};

/**
 * Get Single Task
 *
 * Employees can only access their assigned tasks.
 */
export const getTaskById = async (
  organizationId: string,
  taskId: string,
  userId: string,
  role: "admin" | "manager" | "employee"
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError("Invalid task ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const filter: Record<string, unknown> = {
    _id: taskId,
    organizationId,
    isDeleted: { $ne: true }
  };

  // Employees can only access their assigned tasks.
  if (role === "employee") {
    filter.assignee = new mongoose.Types.ObjectId(userId);
  }

  const task = await Task.findOne(filter)
    .populate("project", "name status")
    .populate("assignee", "name email role")
    .populate("createdBy", "name email")
    .lean();

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  return task;
};

/**
 * Update Task
 *
 * Employees can only update their assigned tasks.
 * Automatically notifies the current/new assignee.
 */
export const updateTask = async (
  organizationId: string,
  taskId: string,
  userId: string,
  role: "admin" | "manager" | "employee",
  input: UpdateTaskInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError("Invalid task ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const filter: Record<string, unknown> = {
    _id: taskId,
    organizationId,
    isDeleted: { $ne: true }
  };

  // Employees can only update their assigned tasks.
  if (role === "employee") {
    filter.assignee = new mongoose.Types.ObjectId(userId);

    // Employees cannot reassign tasks.
    if (input.assignee) {
      throw new AppError(
        "Employees cannot reassign tasks",
        403
      );
    }
  }

  // Validate new assignee if provided.
  if (input.assignee) {
    const assignee = await User.findOne({
      _id: input.assignee,
      organizationId,
      role: "employee",
      isActive: true
    });

    if (!assignee) {
      throw new AppError(
        "Assignee must be an active employee in your organization",
        400
      );
    }
  }

  // Get the existing task before updating.
  const existingTask = await Task.findOne(filter);

  if (!existingTask) {
    throw new AppError("Task not found", 404);
  }

  const previousAssigneeId = existingTask.assignee.toString();

  const updatedTask = await Task.findOneAndUpdate(
    filter,
    {
      $set: input
    },
    {
      new: true,
      runValidators: true
    }
  )
    .populate("project", "name status")
    .populate("assignee", "name email")
    .lean();

  if (!updatedTask) {
    throw new AppError("Task not found", 404);
  }

  const newAssigneeId = input.assignee
  ? input.assignee.toString()
  : previousAssigneeId;

  // If the task was reassigned, notify the new assignee.
  if (newAssigneeId !== previousAssigneeId) {
    await createNotification(organizationId, {
      recipient: newAssigneeId,
      message: `Task "${updatedTask.title}" has been assigned to you.`,
      type: "task"
    });
  } else {
    // Otherwise notify the existing assignee about the update.
    await createNotification(organizationId, {
      recipient: newAssigneeId,
      message: `Task "${updatedTask.title}" has been updated.`,
      type: "task"
    });
  }

  await createActivityLog({
  organizationId,
  userId,
  action: "update",
  resource: "task",
  resourceId: taskId,
  description: `Updated task "${updatedTask.title}"`,
  metadata: {
    changedFields: Object.keys(input),
    previousAssigneeId,
    newAssigneeId
  }
});

  return updatedTask;
};

/**
 * Delete Task
 *
 * Only admins and managers can delete tasks.
 * Automatically notifies the assigned employee.
 */
export const deleteTask = async (
  organizationId: string,
  taskId: string,
  userId: string,
  role: "admin" | "manager" | "employee"
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError("Invalid task ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  // Only admins and managers can delete tasks.
  if (role === "employee") {
    throw new AppError(
      "Employees are not allowed to delete tasks",
      403
    );
  }

  const deletedTask = await Task.findOneAndUpdate(
    {
      _id: taskId,
      organizationId,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  ).lean();

  if (!deletedTask) {
    throw new AppError("Task not found", 404);
  }

  // Notify the assigned employee.
  await createNotification(organizationId, {
    recipient: deletedTask.assignee.toString(),
    message: `Task "${deletedTask.title}" has been deleted.`,
    type: "task"
  });

  await createActivityLog({
  organizationId,
  userId,
  action: "delete",
  resource: "task",
  resourceId: taskId,
  description: `Deleted task "${deletedTask.title}"`,
  metadata: {
    assigneeId: deletedTask.assignee.toString()
  }
});

  return deletedTask;
};