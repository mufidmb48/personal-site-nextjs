import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: {
    default: "CMS Dashboard",
    template: "%s | CMS",
  },
  robots: { index: false, follow: false },
};

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminUser = await requireAdmin("/admin/login");

  return (
    <AdminShell adminEmail={adminUser.email ?? "Administrator"}>
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface text-on-surface-variant">
          <p className="type-body-medium">Loading CMS...</p>
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
