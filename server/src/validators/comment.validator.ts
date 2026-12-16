
import { z } from "zod";

// Create Comment Validation
export const createCommentSchema = z.object({
  task: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid task ID"
    ),

  message: z
    .string()
    .trim()
    .min(1, "Comment message is required")
    .max(2000, "Comment cannot exceed 2000 characters")
});

// Update Comment Validation
export const updateCommentSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Comment message is required")
    .max(2000, "Comment cannot exceed 2000 characters")
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required"
  }
);

// Types
export type CreateCommentInput = z.infer<
  typeof createCommentSchema
>;

export type UpdateCommentInput = z.infer<
  typeof updateCommentSchema
>;
