"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import { ApiClientError } from "@/lib/api-client";
import type {
  Task,
  TaskStats,
  TaskQueryParams,
  TaskStatus,
} from "@/types/task";
import type { CreateTaskInput, UpdateTaskInput } from "@/lib/validations";
import {
  createTask,
  deleteTask,
  fetchTasksWithStats,
  updateTask,
} from "../api/tasks-api";

interface TasksData {
  tasks: Task[];
  stats: TaskStats;
}

function computeStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = total - completed;
  const completionPercentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pending, completionPercentage };
}

export function useTasks(params: TaskQueryParams) {
  return useQuery({
    queryKey: queryKeys.tasks.list(params),
    queryFn: () => fetchTasksWithStats(params),
    placeholderData: (previous) => previous, // keep old data visible while refetching
    staleTime: 30 * 1000,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      toast.success("Task created");
    },
    onError: (error: ApiClientError) => {
      toast.error(error.message ?? "Could not create task");
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      updateTask(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      toast.success("Task updated");
    },
    onError: (error: ApiClientError) => {
      toast.error(error.message ?? "Could not update task");
    },
  });
}

/**
 * Optimistically flips a task's status. We snapshot every cached task list,
 * apply the change (and recompute stats) immediately, then roll back if the
 * request fails.
 */
export function useToggleTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      updateTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all });
      const snapshots = queryClient.getQueriesData<TasksData>({
        queryKey: queryKeys.tasks.all,
      });

      snapshots.forEach(([key, data]) => {
        if (!data) return;
        const nextTasks = data.tasks.map((task) =>
          task.id === id ? { ...task, status } : task
        );
        queryClient.setQueryData<TasksData>(key, {
          tasks: nextTasks,
          stats: computeStats(nextTasks),
        });
      });

      return { snapshots };
    },
    onError: (error: ApiClientError, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      toast.error(error.message ?? "Could not update task");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all });
      const snapshots = queryClient.getQueriesData<TasksData>({
        queryKey: queryKeys.tasks.all,
      });

      snapshots.forEach(([key, data]) => {
        if (!data) return;
        const nextTasks = data.tasks.filter((task) => task.id !== id);
        queryClient.setQueryData<TasksData>(key, {
          tasks: nextTasks,
          stats: computeStats(nextTasks),
        });
      });

      return { snapshots };
    },
    onError: (error: ApiClientError, _id, context) => {
      context?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      toast.error(error.message ?? "Could not delete task");
    },
    onSuccess: () => {
      toast.success("Task deleted");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}
