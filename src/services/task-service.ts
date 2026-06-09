import { connectToDatabase } from "@/lib/db";
import { ApiError } from "@/lib/api-response";
import { Task as TaskModel, type TaskDocument } from "@/models/Task";
import type { Task, TaskStats, TaskQueryParams } from "@/types/task";
import type { CreateTaskInput, UpdateTaskInput } from "@/lib/validations";
import { Types } from "mongoose";

function serialize(doc: TaskDocument): Task {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    status: doc.status,
    dueDate: doc.dueDate ? doc.dueDate.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function listTasks(
  userId: string,
  params: TaskQueryParams = {}
): Promise<Task[]> {
  await connectToDatabase();

  const filter: Record<string, unknown> = { user: userId };

  if (params.status && params.status !== "all") {
    filter.status = params.status;
  }

  if (params.search) {
    // Case-insensitive match across title and description.
    const escaped = params.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const docs = await TaskModel.find(filter).sort({ createdAt: -1 }).lean(false);
  return docs.map(serialize);
}

export async function getTaskById(
  userId: string,
  taskId: string
): Promise<Task> {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, "Invalid task id");
  }

  const doc = await TaskModel.findOne({ _id: taskId, user: userId });
  if (!doc) {
    throw new ApiError(404, "Task not found");
  }
  return serialize(doc);
}

export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<Task> {
  await connectToDatabase();

  const doc = await TaskModel.create({
    user: userId,
    title: input.title,
    description: input.description ?? "",
    status: input.status ?? "pending",
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
  });

  return serialize(doc);
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<Task> {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, "Invalid task id");
  }

  const update: Record<string, unknown> = {};
  if (input.title !== undefined) update.title = input.title;
  if (input.description !== undefined) update.description = input.description;
  if (input.status !== undefined) update.status = input.status;
  if (input.dueDate !== undefined) {
    update.dueDate = input.dueDate ? new Date(input.dueDate) : null;
  }

  const doc = await TaskModel.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: update },
    { new: true, runValidators: true }
  );

  if (!doc) {
    throw new ApiError(404, "Task not found");
  }
  return serialize(doc);
}

export async function deleteTask(
  userId: string,
  taskId: string
): Promise<void> {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, "Invalid task id");
  }

  const result = await TaskModel.deleteOne({ _id: taskId, user: userId });
  if (result.deletedCount === 0) {
    throw new ApiError(404, "Task not found");
  }
}

/**
 * Computes dashboard metrics in the database with a single aggregation rather
 * than pulling every document into memory.
 */
export async function getTaskStats(userId: string): Promise<TaskStats> {
  await connectToDatabase();

  const [row] = await TaskModel.aggregate<{
    total: number;
    completed: number;
  }>([
    { $match: { user: new Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
        },
      },
    },
  ]);

  const total = row?.total ?? 0;
  const completed = row?.completed ?? 0;
  const pending = total - completed;
  const completionPercentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, pending, completionPercentage };
}
