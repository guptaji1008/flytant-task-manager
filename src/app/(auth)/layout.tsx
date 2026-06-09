import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-muted/40 p-4">
      <Link href="/" className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <span className="text-xl font-semibold tracking-tight">TaskFlow</span>
      </Link>
      {children}
    </div>
  );
}
