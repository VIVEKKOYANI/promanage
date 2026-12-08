
import { z } from "zod";

export const createProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(150, "Project name cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .max(5000, "Description cannot exceed 5000 characters")
      .optional()
      .default(""),

    team: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid team ID"),

    manager: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid manager ID"),

    status: z
      .enum(["planning", "active", "on-hold", "completed"])
      .optional()
      .default("planning"),

    priority: z
      .enum(["low", "medium", "high"])
      .optional()
      .default("medium"),

    startDate: z.coerce.date().optional(),

    deadline: z.coerce.date().optional()
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.deadline ||
      data.deadline >= data.startDate,
    {
      message: "Deadline cannot be earlier than start date",
      path: ["deadline"]
    }
  );

export type CreateProjectInput = z.infer<
  typeof createProjectSchema
>;

export const updateProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters")
    .max(150, "Project name cannot exceed 150 characters")
    .optional(),

  description: z
    .string()
    .trim()
    .max(5000, "Description cannot exceed 5000 characters")
    .optional(),

  status: z
    .enum(["planning", "active", "on-hold", "completed"])
    .optional(),

  priority: z
    .enum(["low", "medium", "high"])
    .optional(),

  startDate: z.coerce.date().optional(),

  deadline: z.coerce.date().optional()
})
.refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export type UpdateProjectInput = z.infer<
  typeof updateProjectSchema
>;