import { NextRequest } from "next/server";
import { updateTaskSchema } from "@/lib/validations";
import { requireUser } from "@/services/require-user";
import { getTaskById, updateTask, deleteTask } from "@/services/task-service";
import { ok, handleApiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const task = await getTaskById(user.sub, id);
    return ok({ task });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const input = updateTaskSchema.parse(body);

    const task = await updateTask(user.sub, id, input);
    return ok({ task });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await deleteTask(user.sub, id);
    return ok({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
