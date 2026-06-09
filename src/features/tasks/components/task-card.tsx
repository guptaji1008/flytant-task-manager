"use client";

import { MoreVertical, Pencil, Trash2, CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatDate, isOverdue } from "@/utils/date";
import { useToggleTaskStatus } from "../hooks/use-tasks";
import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const toggle = useToggleTaskStatus();
  const isCompleted = task.status === "completed";
  const overdue = !isCompleted && isOverdue(task.dueDate);

  const handleToggle = (checked: boolean) => {
    toggle.mutate({ id: task.id, status: checked ? "completed" : "pending" });
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-start gap-4 p-4">
        <Checkbox
          checked={isCompleted}
          onCheckedChange={(checked) => handleToggle(Boolean(checked))}
          className="mt-1"
          aria-label={
            isCompleted ? "Mark task as pending" : "Mark task as completed"
          }
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                "font-medium leading-snug",
                isCompleted && "text-muted-foreground line-through"
              )}
            >
              {task.title}
            </h3>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Task actions"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(task)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {task.description && (
            <p
              className={cn(
                "mt-1 text-sm text-muted-foreground",
                isCompleted && "line-through"
              )}
            >
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={isCompleted ? "success" : "warning"}>
              {isCompleted ? "Completed" : "Pending"}
            </Badge>
            {task.dueDate && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs text-muted-foreground",
                  overdue && "font-medium text-destructive"
                )}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(task.dueDate)}
                {overdue && " · Overdue"}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
