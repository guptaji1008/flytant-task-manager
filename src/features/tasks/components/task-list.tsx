"use client";

import { ClipboardList, SearchX, AlertTriangle, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./task-card";
import type { Task } from "@/types/task";

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  hasActiveFilters: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onNewTask: () => void;
}

function TaskCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-4">
        <Skeleton className="mt-1 h-5 w-5 rounded-md" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-5 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          {icon}
        </span>
        <div className="space-y-1">
          <h3 className="font-medium">{title}</h3>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        </div>
        {action}
      </CardContent>
    </Card>
  );
}

export function TaskList({
  tasks,
  isLoading,
  isError,
  onRetry,
  hasActiveFilters,
  onEdit,
  onDelete,
  onNewTask,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <TaskCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6" />}
        title="Couldn’t load your tasks"
        description="Something went wrong while fetching. Check your connection and try again."
        action={
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (tasks.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<SearchX className="h-6 w-6" />}
        title="No matching tasks"
        description="No tasks match your current search and filters. Try adjusting them."
      />
    ) : (
      <EmptyState
        icon={<ClipboardList className="h-6 w-6" />}
        title="No tasks yet"
        description="Create your first task to start tracking your work."
        action={
          <Button onClick={onNewTask}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
