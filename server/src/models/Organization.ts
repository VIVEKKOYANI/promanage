
/**
 * Organization Model
 *
 * Stores organization information for the ProManage
 * multi-tenant SaaS application.
 */

import mongoose, { Schema, Document } from "mongoose";

export interface IOrganization extends Document {
  name: string;
  slug: string;
  isActive: boolean;
}

const organizationSchema = new Schema<IOrganization>(
  {
    // Organization display name
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    // Unique URL-friendly organization identifier
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 120
    },

    // Allows administrators to activate or deactivate an organization
    isActive: {
      type: Boolean,
      default: true,
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Organization = mongoose.model<IOrganization>(
  "Organization",
  organizationSchema
);

export default Organization;
