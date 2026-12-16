
import mongoose, { Schema, Document } from "mongoose";

export interface IComment extends Document {
  task: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  organizationId: mongoose.Types.ObjectId;
  message: string;
  isDeleted: boolean;
  deletedAt?: Date | null;
}

const commentSchema = new Schema<IComment>(
  {
    task: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
      index: true
    },

    user: {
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
      maxlength: 2000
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

// Optimize comment retrieval by organization and task.
commentSchema.index({
  organizationId: 1,
  task: 1,
  createdAt: -1
});

// Optimize comment retrieval by user.
commentSchema.index({
  organizationId: 1,
  user: 1
});

const Comment = mongoose.model<IComment>(
  "Comment",
  commentSchema
);

export default Comment;
