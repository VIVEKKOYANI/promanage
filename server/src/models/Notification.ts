
import mongoose, { Schema, Document } from "mongoose";

export type NotificationType =
  | "task"
  | "project"
  | "system";

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId;
  organizationId: mongoose.Types.ObjectId;
  message: string;
  type: NotificationType;
  isRead: boolean;
  readAt?: Date | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 500
    },

    type: {
      type: String,
      enum: ["task", "project", "system"],
      default: "system",
      required: true
    },

    isRead: {
      type: Boolean,
      default: false,
      required: true
    },

    readAt: {
      type: Date,
      default: null
    },

    isDeleted: {
      type: Boolean,
      default: false,
      required: true
    },

    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Recipient notification listing and unread filtering.
notificationSchema.index({
  organizationId: 1,
  recipient: 1,
  isDeleted: 1,
  isRead: 1,
  createdAt: -1
});

// Notification type filtering.
notificationSchema.index({
  organizationId: 1,
  recipient: 1,
  type: 1,
  createdAt: -1
});

const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);

export default Notification;