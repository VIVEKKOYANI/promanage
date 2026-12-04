
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

interface AccessTokenPayload extends JwtPayload {
  sub: string;
  organizationId: string;
  role: "admin" | "manager" | "employee";
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    organizationId: string;
    role: "admin" | "manager" | "employee";
  };
}

/**
 * Authentication Middleware
 *
 * Verifies the access JWT and attaches
 * authenticated user information to the request.
 */
export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET
    ) as AccessTokenPayload;

    if (
      typeof decoded.sub !== "string" ||
      !mongoose.Types.ObjectId.isValid(decoded.sub) ||
      typeof decoded.organizationId !== "string" ||
      !mongoose.Types.ObjectId.isValid(decoded.organizationId) ||
      !["admin", "manager", "employee"].includes(decoded.role)
    ) {
      return next(new AppError("Invalid access token", 401));
    }

    req.user = {
      id: decoded.sub,
      organizationId: decoded.organizationId,
      role: decoded.role
    };

    next();
  } catch {
    return next(new AppError("Invalid or expired access token", 401));
  }
};
