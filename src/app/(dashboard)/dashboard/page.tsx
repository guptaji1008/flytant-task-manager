import type { Metadata } from "next";
import { DashboardView } from "@/features/tasks/components/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard — TaskFlow",
};

export default function DashboardPage() {
  return <DashboardView />;
}
