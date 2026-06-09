import { NextRequest } from "next/server";
import { createTaskSchema } from "@/lib/validations";
import { requireUser } from "@/services/require-user";
import { listTasks, createTask, getTaskStats } from "@/services/task-service";
import { ok, handleApiError } from "@/lib/api-response";
import type { TaskStatusFilter } from "@/types/task";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const { searchParams } = request.nextUrl;

    const search = searchParams.get("search") ?? undefined;
    const statusParam = searchParams.get("status") ?? "all";
    const includeStats = searchParams.get("includeStats") === "true";

    const status = (
      ["all", "pending", "completed"].includes(statusParam)
        ? statusParam
        : "all"
    ) as TaskStatusFilter;

    const tasks = await listTasks(user.sub, { search, status });

    if (includeStats) {
      const stats = await getTaskStats(user.sub);
      return ok({ tasks, stats });
    }

    return ok({ tasks });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = createTaskSchema.parse(body);

    const task = await createTask(user.sub, input);
    return ok({ task }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
