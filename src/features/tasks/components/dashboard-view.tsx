"use client";

import { useMemo, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { useTasks } from "../hooks/use-tasks";
import { StatsCards } from "./stats-cards";
import { TaskFilters } from "./task-filters";
import { TaskList } from "./task-list";
import { TaskFormDialog } from "./task-form-dialog";
import { DeleteTaskDialog } from "./delete-task-dialog";
import type { Task, TaskStatusFilter } from "@/types/task";

export function DashboardView() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatusFilter>("all");
  const debouncedSearch = useDebounce(search, 300);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const params = useMemo(
    () => ({ search: debouncedSearch, status }),
    [debouncedSearch, status]
  );

  const { data, isLoading, isError, refetch, isFetching } = useTasks(params);

  const tasks = data?.tasks ?? [];
  const hasActiveFilters = debouncedSearch.trim() !== "" || status !== "all";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Track your progress and manage your tasks in one place.
        </p>
      </div>

      {/* Stats use the full dataset, so only show their skeleton on first load */}
      <StatsCards stats={data?.stats} isLoading={isLoading} />

      <div className="space-y-4">
        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          onNewTask={() => setIsCreateOpen(true)}
        />

        {/* Subtle indicator when refetching with existing data on screen */}
        <div className="min-h-[1rem]">
          {isFetching && !isLoading && (
            <p className="text-xs text-muted-foreground">Updating…</p>
          )}
        </div>

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          hasActiveFilters={hasActiveFilters}
          onEdit={(task) => setEditingTask(task)}
          onDelete={(task) => setDeletingTask(task)}
          onNewTask={() => setIsCreateOpen(true)}
        />
      </div>

      {/* Create dialog */}
      <TaskFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />

      {/* Edit dialog (controlled by presence of editingTask) */}
      <TaskFormDialog
        open={Boolean(editingTask)}
        onOpenChange={(open) => {
          if (!open) setEditingTask(undefined);
        }}
        task={editingTask}
      />

      {/* Delete confirmation */}
      <DeleteTaskDialog
        task={deletingTask}
        onOpenChange={(open) => {
          if (!open) setDeletingTask(null);
        }}
      />
    </div>
  );
}
