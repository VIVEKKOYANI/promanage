import { z } from "zod";

export const activityLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  action: z.enum([
    "login",
    "create",
    "update",
    "delete"
  ]).optional(),

  resource: z.enum([
    "user",
    "project",
    "task",
    "comment",
    "team",
    "system"
  ]).optional(),

  user: z.string().regex(/^[a-f\d]{24}$/i).optional(),

  sortOrder: z.enum(["asc", "desc"]).default("desc")
});

export type ActivityLogQueryInput = z.infer<
  typeof activityLogQuerySchema
>;