
/**
 * Authentication Controller
 *
 * Handles HTTP requests related to authentication.
 * Validates incoming data and returns standardized API responses.
 */

import { env } from "../config/env.js";

import type { Request, Response } from "express";

import { registerSchema } from "../validators/auth.validator.js";
import { registerOrganization } from "../services/auth.service.js";

export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  // 1. Validate request body
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });

    return;
  }

  // 2. Register organization and admin user
  const result = await registerOrganization(validation.data);

  // 3. Send successful response
  res.status(201).json({
    success: true,
    message: "Organization registered successfully",
    data: result
  });
};


/**
 * Login Controller
 *
 * Handles user login requests and returns
 * authentication details.
 */

import { loginSchema } from "../validators/auth.validator.js";
import { loginUser } from "../services/auth.service.js";

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
    return;
  }

  const result = await loginUser(validation.data);

  const { refreshToken, ...responseData } = result;

  // Store refresh token in a secure HTTP-only cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: "/api/auth"
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: responseData
  });
};
