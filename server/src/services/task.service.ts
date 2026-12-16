
import mongoose from "mongoose";
import Task,{ITask} from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import {AppError} from "../utils/AppError.js";
import { CreateTaskInput, UpdateTaskInput } from "../validators/task.validator.js";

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

  // Verify that the project belongs to this organization
  const project = await Project.findOne({
    _id: input.project,
    organizationId,
    isDeleted: { $ne: true }
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  // Verify that the assignee is an active employee
  // within the same organization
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

  return task;
};


export const getTasksByOrganization = async (
  organizationId: string,
  userId: string,
  role: "admin" | "manager" | "employee"
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const filter: Record<string, unknown> = {
    organizationId,
    isDeleted: { $ne: true }
  } as const;

  // Employees can only see their assigned tasks
  if (role === "employee") {
    filter.assignee = new mongoose.Types.ObjectId(userId);
  }

  const tasks = await Task.find(filter)
    .populate("project", "name status")
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return tasks;
};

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

  // Employees can only access their assigned tasks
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

// Update an existing task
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

  // Employees can only update their assigned tasks
  if (role === "employee") {
    filter.assignee = new mongoose.Types.ObjectId(userId);

    // Employees cannot reassign tasks
    if (input.assignee) {
      throw new AppError(
        "Employees cannot reassign tasks",
        403
      );
    }
  }

  // Validate new assignee if provided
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

  return updatedTask;
};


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

  // Only admins and managers can delete tasks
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

  return deletedTask;
};