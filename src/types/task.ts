export type TaskStatus = "pending" | "completed";

/**
 * The canonical task shape returned by the API and consumed by the UI.
 * Dates are serialized as ISO strings over the wire.
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  completionPercentage: number;
}

export type TaskStatusFilter = TaskStatus | "all";

export interface TaskQueryParams {
  search?: string;
  status?: TaskStatusFilter;
}
