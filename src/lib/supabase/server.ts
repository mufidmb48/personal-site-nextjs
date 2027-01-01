import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Request-scoped Supabase server client with cookie-based session handling.
 * Use this in Server Components, Server Actions, and Route Handlers that need
 * authenticated user context. Do not call inside `"use cache"` functions.
 */
export async function createSupabaseServerClient() {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
          // Session refresh is handled by src/proxy.ts.
        }
      },
    },
  });
}

/**
 * Cookie-free public Supabase client for reading published content under RLS.
 * Safe to use inside cached queries and static generation (`generateStaticParams`).
 */
export function createSupabasePublicClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
