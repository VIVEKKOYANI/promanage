
import { z } from "zod";

// Create Notification
export const createNotificationSchema = z.object({
  recipient: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid recipient ID"),

  message: z
    .string()
    .trim()
    .min(1, "Notification message is required")
    .max(500, "Notification cannot exceed 500 characters"),

  type: z
    .enum(["task", "project", "system"])
    .optional()
    .default("system")
});

// Notification List Query
export const notificationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  isRead: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  type: z
    .enum(["task", "project", "system"])
    .optional(),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc")
});

export type CreateNotificationInput = z.infer<
  typeof createNotificationSchema
>;

export type NotificationQueryInput = z.infer<
  typeof notificationQuerySchema
>;
