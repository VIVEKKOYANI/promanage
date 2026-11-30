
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

import User from "../models/User.js";
import Organization from "../models/Organization.js";

import type { RegisterInput } from "../validators/auth.validator.js";
import { AppError } from "../utils/AppError.js";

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
  input: RegisterInput
): Promise<RegisterResult> => {
  const email = input.email.toLowerCase().trim();

  // Check whether the email is already registered.
  const existingUser = await User.findOne({ email });

  if (existingUser) {
  throw new AppError(
    "Email is already registered",
    409
  );
}

  // Hash password before storing it.
  const hashedPassword = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  // Generate a URL-friendly organization slug.
  const baseSlug =
    slugify(input.organizationName, {
      lower: true,
      strict: true,
      trim: true
    }) || "organization";

  const session = await mongoose.startSession();

  try {
    let result: RegisterResult | undefined;

    await session.withTransaction(async () => {
      // Generate a unique slug inside the transaction.
      let slug = baseSlug;
      let counter = 1;

      while (
        await Organization.exists({ slug }).session(session)
      ) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      // Create organization.
      const [organization] = await Organization.create(
        [
          {
            name: input.organizationName,
            slug
          }
        ],
        { session }
      );

      // Create first user as organization admin.
      const [user] = await User.create(
        [
          {
            name: input.name,
            email,
            password: hashedPassword,
            role: "admin",
            organizationId: organization._id
          }
        ],
        { session }
      );

      // Return only safe public fields.
      result = {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          organizationId: organization._id.toString()
        },
        organization: {
          id: organization._id.toString(),
          name: organization.name,
          slug: organization.slug
        }
      };
    });

    if (!result) {
      throw new Error("REGISTRATION_FAILED");
    }

    return result;
  } catch (error: unknown) {
    // Handle duplicate email or slug conflicts.
    if (
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000
) {
  throw new AppError(
    "Email or organization already exists",
    409
  );
}

    throw error;
  } finally {
    await session.endSession();
  }
};
