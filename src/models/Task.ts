import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface TaskDocument extends mongoose.Document {
  user: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: "pending" | "completed";
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<TaskDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
      index: true,
    },
    dueDate: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const r = ret as Record<string, unknown>;
        r.id = (r._id as { toString(): string }).toString();
        delete r._id;
        delete r.__v;
        delete r.user;
        return r;
      },
    },
  }
);

// Compound index: the dashboard always queries a user's tasks, often by status.
taskSchema.index({ user: 1, status: 1, createdAt: -1 });

export const Task: Model<TaskDocument> =
  (models.Task as Model<TaskDocument>) ||
  model<TaskDocument>("Task", taskSchema);
