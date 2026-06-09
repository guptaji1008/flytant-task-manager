import type { TaskQueryParams } from "@/types/task";

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (params: TaskQueryParams) => ["tasks", "list", params] as const,
    detail: (id: string) => ["tasks", "detail", id] as const,
  },
};
