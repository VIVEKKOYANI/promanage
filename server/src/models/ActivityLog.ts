import mongoose, { Schema, Document } from "mongoose";

export type ActivityAction =
  | "login"
  | "create"
  | "update"
  | "delete";

export type ActivityResource =
  | "user"
  | "project"
  | "task"
  | "comment"
  | "team"
  | "system";

export interface IActivityLog extends Document {
  organizationId: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: ActivityAction;
  resource: ActivityResource;
  resourceId?: mongoose.Types.ObjectId;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    action: {
      type: String,
      enum: ["login", "create", "update", "delete"],
      required: true
    },

    resource: {
      type: String,
      enum: ["user", "project", "task", "comment", "team", "system"],
      required: true
    },

    resourceId: {
      type: Schema.Types.ObjectId,
      default: null
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 500
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    },

    ipAddress: {
      type: String,
      maxlength: 100
    },

    userAgent: {
      type: String,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

activityLogSchema.index({
  organizationId: 1,
  createdAt: -1
});

activityLogSchema.index({
  organizationId: 1,
  user: 1,
  createdAt: -1
});

activityLogSchema.index({
  organizationId: 1,
  resource: 1,
  action: 1,
  createdAt: -1
});

const ActivityLog = mongoose.model<IActivityLog>(
  "ActivityLog",
  activityLogSchema
);

export default ActivityLog;