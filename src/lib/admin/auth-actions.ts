"use server";

import { redirect } from "next/navigation";
import { signInWithEmail, signOutCurrentUser } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface LoginActionState {
  error: string | null;
}

export async function loginAdminAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase environment variables are not configured. Check .env.local.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid administrator email address." };
  }

  if (!password || password.length < 6) {
    return { error: "Please enter your password." };
  }

  const { user, error } = await signInWithEmail(email, password);

  if (error || !user) {
    return {
      error: error ?? "Invalid credentials or insufficient permissions.",
    };
  }

  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  await signOutCurrentUser();
  redirect("/admin/login");
}
