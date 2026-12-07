import { z } from "zod";

export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters")
    .max(100, "Team name cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .default(""),

  teamLead: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid Team Lead ID"),

  members: z
    .array(
      z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Member ID")
    )
    .max(100, "A team cannot have more than 100 members")
    .optional()
    .default([])
    .refine(
      (members) => new Set(members).size === members.length,
      "Duplicate members are not allowed"
    )
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;