"use client";

import { ListTodo, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { TaskStats } from "@/types/task";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
}

function StatCard({ label, value, icon, accent }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}
        >
          {icon}
        </span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tabular-nums">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsCards({
  stats,
  isLoading,
}: {
  stats?: TaskStats;
  isLoading: boolean;
}) {
  if (isLoading || !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-4 p-5">
              <Skeleton className="h-11 w-11 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-7 w-12" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total tasks"
        value={stats.total}
        icon={<ListTodo className="h-5 w-5 text-primary" />}
        accent="bg-primary/10"
      />
      <StatCard
        label="Completed"
        value={stats.completed}
        icon={<CheckCircle2 className="h-5 w-5 text-success" />}
        accent="bg-success/10"
      />
      <StatCard
        label="Pending"
        value={stats.pending}
        icon={<Clock className="h-5 w-5 text-amber-500" />}
        accent="bg-amber-500/10"
      />
      <Card>
        <CardContent className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Completion</p>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.completionPercentage}%
              </p>
            </div>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-valuenow={stats.completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
