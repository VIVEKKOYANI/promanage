
import mongoose, { Schema, Document } from "mongoose";

export type TaskStatus =
  | "todo"
  | "in-progress"
  | "review"
  | "done";

export type TaskPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";

export interface ITask extends Document {
  title: string;
  description?: string;
  organizationId: mongoose.Types.ObjectId;
  project: mongoose.Types.ObjectId;
  assignee: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  isDeleted: boolean;
  deletedAt?: Date | null;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000
    },

    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["todo", "in-progress", "review", "done"],
      default: "todo"
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium"
    },

    dueDate: {
      type: Date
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

// Organization-based indexes for multi-tenant queries
taskSchema.index({ organizationId: 1, status: 1 });

taskSchema.index({
  organizationId: 1,
  assignee: 1,
  status: 1
});

taskSchema.index({
  organizationId: 1,
  project: 1,
  createdAt: -1
});

taskSchema.index({
  organizationId: 1,
  dueDate: 1
});

const Task = mongoose.model<ITask>("Task", taskSchema);

export default Task;