import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import DashboardNav from "@/components/DashboardNav";

async function DashboardShell({ children }) {
  const session = await getCurrentUser();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-raised)]">
      <DashboardNav userEmail={session.email} role={session.role} />
      <div className="lg:pl-64 flex flex-col min-h-screen min-w-0">
        <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface-raised)] text-sm text-muted-foreground">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
