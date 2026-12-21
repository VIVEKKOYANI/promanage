/**
 * Authentication Service
 *
 * Handles registration business logic,
 * password hashing, organization creation,
 * and secure database operations.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import slugify from "slugify";
import jwt from "jsonwebtoken";
import { createHash, randomBytes, randomUUID } from "node:crypto";

import User from "../models/User.js";
import Organization from "../models/Organization.js";
import RefreshToken from "../models/RefreshToken.js";

import type { RegisterInput } from "../validators/auth.validator.js";
import type { LoginInput } from "../validators/auth.validator.js";

import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

import { createActivityLog } from "./activityLog.service.js";

const SALT_ROUNDS = 12;

interface RegisterResult {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    organizationId: string;
  };
  organization: {
    id: string;
    name: string;
    slug: string;
  };
}

/**
 * Registers a new organization and its first admin.
 */
export const registerOrganization = async (
  input: RegisterInput,
): Promise<RegisterResult> => {
  const email = input.email.toLowerCase().trim();

  // Check whether the email is already registered.
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  // Hash password before storing it.
  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  // Generate a URL-friendly organization slug.
  const baseSlug =
    slugify(input.organizationName, {
      lower: true,
      strict: true,
      trim: true,
    }) || "organization";

  const session = await mongoose.startSession();

  try {
    let result: RegisterResult | undefined;

    await session.withTransaction(async () => {
      // Generate a unique slug inside the transaction.
      let slug = baseSlug;
      let counter = 1;

      while (await Organization.exists({ slug }).session(session)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      // Create organization.
      const [organization] = await Organization.create(
        [
          {
            name: input.organizationName,
            slug,
          },
        ],
        { session },
      );

      // Create first user as organization admin.
      const [user] = await User.create(
        [
          {
            name: input.name,
            email,
            password: hashedPassword,
            role: "admin",
            organizationId: organization._id,
          },
        ],
        { session },
      );

      // Return only safe public fields.
      result = {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          organizationId: organization._id.toString(),
        },
        organization: {
          id: organization._id.toString(),
          name: organization.name,
          slug: organization.slug,
        },
      };
    });

    if (!result) {
      throw new Error("REGISTRATION_FAILED");
    }

    await createActivityLog({
      organizationId: result.user.organizationId,
      userId: result.user.id,
      action: "create",
      resource: "user",
      resourceId: result.user.id,
      description: `Registered organization "${result.organization.name}"`,
      metadata: {
        role: "admin",
        organizationName: result.organization.name,
      },
    });

    return result;
  } catch (error: unknown) {
    // Handle duplicate email or slug conflicts.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Email or organization already exists", 409);
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

/**
 * Login Service
 *
 * Verifies user credentials and generates
 * a secure JWT access token.
 */

export const loginUser = async (input: LoginInput) => {
  const email = input.email.toLowerCase().trim();

  // Find user and explicitly include password
  const user = await User.findOne({ email }).select("+password");

  // Use the same error for unknown email and wrong password
  // Prevent user enumeration by using the same error message
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(input.password, user.password);

  // Prevent user enumeration by using the same error message
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // Check whether user is active
  if (!user.isActive) {
    throw new AppError("Your account is inactive", 403);
  }

  // Check whether organization is active
  const organization = await Organization.findOne({
    _id: user.organizationId,
    isActive: true,
  });

  if (!organization) {
    throw new AppError("Organization is inactive", 403);
  }

  // Generate access token
  const accessToken = jwt.sign(
    {
      sub: user._id.toString(),
      organizationId: user.organizationId.toString(),
      role: user.role,
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const refreshTokenData = await createRefreshToken(user._id.toString());

  await createActivityLog({
    organizationId: user.organizationId.toString(),
    userId: user._id.toString(),
    action: "login",
    resource: "user",
    resourceId: user._id.toString(),
    description: `User "${user.name}" logged in`,
    metadata: {
      role: user.role,
    },
  });

  // Return safe user data
  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId.toString(),
    },
    accessToken,
    refreshToken: refreshTokenData.refreshToken,
    tokenType: "Bearer",
    expiresIn: 900,
  };
};

/**
 * Refresh Token Generator
 *
 * Generates a cryptographically secure refresh token,
 * hashes it using SHA-256, and stores only the hash.
 */

const REFRESH_TOKEN_EXPIRY_DAYS = 30;

const hashRefreshToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

export const createRefreshToken = async (userId: string, familyId?: string) => {
  // Generate secure random refresh token
  const refreshToken = randomBytes(64).toString("hex");

  // Hash the token before database storage
  const tokenHash = hashRefreshToken(refreshToken);

  // Generate or reuse token family ID
  const tokenFamilyId = familyId ?? randomUUID();

  // Calculate expiration date
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  );

  // Store hashed token in database
  await RefreshToken.create({
    userId,
    tokenHash,
    familyId: tokenFamilyId,
    expiresAt,
  });

  // Return original token only to the application
  return {
    refreshToken,
    familyId: tokenFamilyId,
    expiresAt,
  };
};

/**
 * Refresh User Session
 *
 * Validates the existing refresh token, detects token reuse,
 * revokes the old token, and generates new tokens.
 */

export const refreshUserSession = async (token: string) => {
  const session = await mongoose.startSession();

  try {
    const tokenHash = hashRefreshToken(token);

    const transactionResult = await session.withTransaction(async () => {
      const storedToken = await RefreshToken.findOne({
        tokenHash,
      }).session(session);

      if (!storedToken) {
        return {
          success: false as const,
          error: new AppError("Invalid refresh token", 401),
        };
      }

      // Detect reuse of an already revoked token
      if (storedToken.revokedAt) {
        await RefreshToken.updateMany(
          { familyId: storedToken.familyId },
          { $set: { revokedAt: new Date() } },
          { session },
        );

        return {
          success: false as const,
          error: new AppError(
            "Refresh token reuse detected. Please log in again.",
            401,
          ),
        };
      }

      // Check token expiration
      if (storedToken.expiresAt <= new Date()) {
        await RefreshToken.updateOne(
          { _id: storedToken._id },
          { $set: { revokedAt: new Date() } },
          { session },
        );

        return {
          success: false as const,
          error: new AppError("Refresh token expired", 401),
        };
      }

      // Find user
      const user = await User.findById(storedToken.userId).session(session);

      if (!user || !user.isActive) {
        await RefreshToken.updateMany(
          { familyId: storedToken.familyId },
          { $set: { revokedAt: new Date() } },
          { session },
        );

        return {
          success: false as const,
          error: new AppError("User account is inactive", 403),
        };
      }

      // Verify organization
      const organization = await Organization.findById(
        user.organizationId,
      ).session(session);

      if (!organization || !organization.isActive) {
        await RefreshToken.updateMany(
          { familyId: storedToken.familyId },
          { $set: { revokedAt: new Date() } },
          { session },
        );

        return {
          success: false as const,
          error: new AppError("Organization is inactive", 403),
        };
      }

      // Generate new refresh token
      const newRefreshToken = randomBytes(64).toString("hex");
      const newTokenHash = hashRefreshToken(newRefreshToken);

      const expiresAt = new Date(
        Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
      );

      // Store new token in the same token family
      await RefreshToken.create(
        [
          {
            userId: user._id,
            tokenHash: newTokenHash,
            familyId: storedToken.familyId,
            expiresAt,
          },
        ],
        { session },
      );

      // Revoke old token and link replacement
      await RefreshToken.updateOne(
        { _id: storedToken._id },
        {
          $set: {
            revokedAt: new Date(),
            replacedByTokenHash: newTokenHash,
          },
        },
        { session },
      );

      // Generate new access token
      const accessToken = jwt.sign(
        {
          sub: user._id.toString(),
          organizationId: user.organizationId.toString(),
          role: user.role,
        },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
      );

      return {
        success: true as const,
        data: {
          accessToken,
          refreshToken: newRefreshToken,
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId.toString(),
          },
        },
      };
    });

    if (!transactionResult) {
      throw new AppError("Unable to refresh session", 500);
    }

    if (!transactionResult.success) {
      throw transactionResult.error;
    }

    return transactionResult.data;
  } finally {
    await session.endSession();
  }
};

/**
 * Logout Service
 *
 * Revokes the current refresh token
 * to terminate the user's session.
 */
export const logoutUser = async (token: string): Promise<void> => {
  const tokenHash = hashRefreshToken(token);

  // Find active refresh token before revoking it.
  const storedToken = await RefreshToken.findOne({
    tokenHash,
    revokedAt: null
  }).select("userId");

  if (!storedToken) {
    return;
  }

  // Revoke refresh token.
  const result = await RefreshToken.updateOne(
    {
      _id: storedToken._id,
      revokedAt: null
    },
    {
      $set: {
        revokedAt: new Date()
      }
    }
  );

  if (result.modifiedCount === 0) {
    return;
  }

  const user = await User.findById(storedToken.userId)
    .select("_id organizationId name");

  if (!user) {
    return;
  }

  await createActivityLog({
    organizationId: user.organizationId.toString(),
    userId: user._id.toString(),
    action: "login",
    resource: "user",
    resourceId: user._id.toString(),
    description: `User "${user.name}" logged out`,
    metadata: {
      event: "logout"
    }
  });
};