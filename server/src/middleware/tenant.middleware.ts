
import { Request, Response, NextFunction } from "express";

import {
  AuthenticatedRequest
} from "./auth.middleware.js";

import {AppError} from "../utils/AppError.js";

/**
 * Tenant Middleware
 *
 * Ensures every protected request has
 * a valid organization context.
 */
export const requireTenant = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authenticatedReq = req as AuthenticatedRequest;

  if (!authenticatedReq.user) {
    return next(
      new AppError("Authentication required", 401)
    );
  }

  if (!authenticatedReq.user.organizationId) {
    return next(
      new AppError("Organization context is required", 403)
    );
  }

  next();
};
