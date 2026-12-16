
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(200, "Task title cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .max(5000, "Description cannot exceed 5000 characters")
    .optional()
    .default(""),

  project: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID"),

  assignee: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignee ID"),

  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .optional()
    .default("medium"),

  dueDate: z.coerce.date().optional()
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2)
      .max(200)
      .optional(),

    description: z
      .string()
      .trim()
      .max(5000)
      .optional(),

    assignee: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignee ID")
      .optional(),

    status: z
      .enum(["todo", "in-progress", "review", "done"])
      .optional(),

    priority: z
      .enum(["low", "medium", "high", "urgent"])
      .optional(),

    dueDate: z.coerce.date().nullable().optional()
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );


export const taskListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  status: z
    .enum(["todo", "in-progress", "review", "done"])
    .optional(),

  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .optional(),

  project: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID")
    .optional(),

  assignee: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignee ID")
    .optional(),

  search: z.string().trim().max(100).optional(),

  sortBy: z
    .enum(["createdAt", "dueDate", "priority", "title"])
    .default("createdAt"),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc"),
});

export type TaskListQueryInput = z.infer<
  typeof taskListQuerySchema
>;

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
