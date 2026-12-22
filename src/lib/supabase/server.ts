import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";

/**
 * All Supabase access happens on the server with the publishable (anon) key.
 * The browser never talks to Supabase directly, and there is no secret key.
 *
 * Row Level Security decides what this key can do:
 * - read published projects and skills
 * - insert contact submissions and analytics events (no reads)
 *
 * Signed-in admin access uses the cookie-based client in ./session.ts.
 */

const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
} as const;

export function isSupabaseConfigured(): boolean {
  return supabaseEnv() !== null;
}

let client: SupabaseClient | null = null;

export function getPublicClient(): SupabaseClient | null {
  const env = supabaseEnv();
  if (!env) return null;
  client ??= createClient(env.url, env.key, options);
  return client;
}
