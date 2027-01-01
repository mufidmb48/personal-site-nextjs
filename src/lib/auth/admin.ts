import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Checks whether a validated Supabase user carries the server-managed admin role.
 * Never trust user_metadata for authorization; only app_metadata is server-controlled.
 */
export function isUserAdmin(user: User | null | undefined): user is User {
  if (!user) return false;
  return user.app_metadata?.role === "admin";
}

/**
 * Returns the currently authenticated Supabase user, or null when unauthenticated
 * or when Supabase is not configured.
 */
export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/**
 * Returns the validated admin user if authenticated and authorized, otherwise null.
 */
export async function getAdminUser(): Promise<User | null> {
  const user = await getCurrentUser();
  return isUserAdmin(user) ? user : null;
}

/**
 * Enforces administrator authorization in Server Components, Route Handlers, or
 * Server Actions. Redirects to home if the user is not an authorized admin.
 */
export async function requireAdmin(redirectTo = "/admin/login"): Promise<User> {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    redirect(redirectTo);
  }
  return adminUser;
}

/**
 * Signs in an administrator with email/password on the server.
 */
export async function signInWithEmail(email: string, password: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, error: error.message };
  }

  if (!isUserAdmin(data.user)) {
    await supabase.auth.signOut();
    return {
      user: null,
      error: "This account is not authorized for administrator access.",
    };
  }

  return { user: data.user, error: null };
}

/**
 * Signs out the current user session on the server.
 */
export async function signOutCurrentUser(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}
