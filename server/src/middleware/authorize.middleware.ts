
import { Request, Response, NextFunction } from "express";

import {
  AuthenticatedRequest
} from "./auth.middleware.js";

import {AppError} from "../utils/AppError.js";

type UserRole = "admin" | "manager" | "employee";

/**
 * Authorization Middleware
 *
 * Checks whether the authenticated user
 * has permission to access a resource.
 */
export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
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

    if (!allowedRoles.includes(authenticatedReq.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403)
      );
    }

    next();
  };
};
