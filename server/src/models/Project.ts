import mongoose, { Schema, Document } from "mongoose";

export type ProjectStatus = "planning" | "active" | "on-hold" | "completed";

export type ProjectPriority = "low" | "medium" | "high";

export interface IProject extends Document {
  name: string;
  description: string;
  organizationId: mongoose.Types.ObjectId;
  team: mongoose.Types.ObjectId;
  manager: mongoose.Types.ObjectId;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate?: Date;
  deadline?: Date;
  isDeleted: boolean;
  deletedAt?: Date | null;
}

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      default: "",
    },

    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    team: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    manager: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["planning", "active", "on-hold", "completed"],
      default: "planning",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
      index: true,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    startDate: Date,

    deadline: Date,
  },
  {
    timestamps: true,
  },
);

// Organization-based project filtering and status queries
projectSchema.index({ organizationId: 1, status: 1 });

// Organization-based team and manager filtering
projectSchema.index({
  organizationId: 1,
  team: 1,
  manager: 1,
});

// Organization-based project deadline queries
projectSchema.index({
  organizationId: 1,
  deadline: 1,
});

const Project = mongoose.model<IProject>("Project", projectSchema);

export default Project;
