import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { ThemeToggle } from "@/components/ui";
import { AppIcon } from "@/components/ui/app-icon";
import { getAdminUser } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function LoginGuard() {
  const adminUser = await getAdminUser();
  if (adminUser) {
    redirect("/admin");
  }
  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface px-4 py-8 sm:px-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-between pb-6">
        <AppIcon href="/" size={30} showWordmark eager />
        <ThemeToggle variant="compact" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center">
        <Suspense
          fallback={
            <div className="h-72 w-full max-w-md rounded-xl bg-surface-container-low" />
          }
        >
          <LoginGuard />
        </Suspense>

        <Link
          href="/"
          className="type-label-large mt-6 inline-flex items-center gap-2 text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>Back to public website</span>
        </Link>
      </main>
    </div>
  );
}
