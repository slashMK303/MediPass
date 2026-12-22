import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminUsersPanel from "@/components/AdminUsersPanel";

async function AdminPageGuard() {
  const session = await getCurrentUser();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <AdminUsersPanel currentAdminId={session.userId} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="py-8 text-sm text-muted-foreground">
          Memuat panel administrator...
        </div>
      }
    >
      <AdminPageGuard />
    </Suspense>
  );
}
