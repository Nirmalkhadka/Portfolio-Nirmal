import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/supabase/env";

/**
 * Supabase client bound to the signed-in admin's session cookies.
 * Create one per request (never share it between requests).
 *
 * In Server Components cookies are read-only, so writes are ignored there;
 * proxy.ts refreshes the session before any /admin page renders. In Server
 * Actions the writes go through, which is how sign-in and sign-out work.
 */
export async function createSessionClient(): Promise<SupabaseClient | null> {
  const env = supabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  // The auth client reads the clock (token expiry) before its first fetch.
  // Mark that as request-time work so Cache Components doesn't treat it as
  // a timestamp leaking into a prerender.
  await io();

  return createServerClient(env.url, env.key, {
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
          // Called from a Server Component: proxy.ts handles the refresh.
        }
      },
    },
  });
}
