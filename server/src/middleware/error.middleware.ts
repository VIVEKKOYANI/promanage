
/**
 * Global Error Handler
 *
 * Handles application errors and returns
 * consistent API error responses.
 */

import type {
  Request,
  Response,
  NextFunction
} from "express";

import { AppError } from "../utils/AppError.js";

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) {
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: null
    });

    return;
  }

  // Never expose internal error details in production.
  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
    errors: null
  });
};
