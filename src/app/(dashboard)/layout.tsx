import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: middleware already guards this, but we re-check on the
  // server so the layout never renders for an unauthenticated request.
  const current = await getCurrentUser();
  if (!current) {
    redirect("/login");
  }

  const user = { id: current.sub, name: current.name, email: current.email };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardHeader user={user} />
      <main className="container py-8">{children}</main>
    </div>
  );
}
