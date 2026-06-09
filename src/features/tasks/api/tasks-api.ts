import { apiFetch } from "@/lib/api-client";
import type { Task, TaskStats, TaskQueryParams } from "@/types/task";
import type { CreateTaskInput, UpdateTaskInput } from "@/lib/validations";

function buildQueryString(params: TaskQueryParams, includeStats: boolean) {
  const search = new URLSearchParams();
  if (params.search) search.set("search", params.search);
  if (params.status && params.status !== "all") {
    search.set("status", params.status);
  }
  if (includeStats) search.set("includeStats", "true");
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function fetchTasksWithStats(params: TaskQueryParams) {
  return apiFetch<{ tasks: Task[]; stats: TaskStats }>(
    `/api/tasks${buildQueryString(params, true)}`
  );
}

export function fetchTask(id: string) {
  return apiFetch<{ task: Task }>(`/api/tasks/${id}`);
}

export function createTask(input: CreateTaskInput) {
  return apiFetch<{ task: Task }>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: UpdateTaskInput) {
  return apiFetch<{ task: Task }>(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string) {
  return apiFetch<{ success: boolean }>(`/api/tasks/${id}`, {
    method: "DELETE",
  });
}
