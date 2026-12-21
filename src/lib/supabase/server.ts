import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * All Supabase access happens on the server. The browser never talks to
 * Supabase directly, so no key is exposed with a NEXT_PUBLIC_ prefix.
 *
 * - Public client (publishable / anon key): reads published projects & skills.
 *   Row Level Security limits it to `is_published = true` rows.
 * - Admin client (secret / service_role key): writes contact submissions and
 *   analytics events. Those tables have RLS on and no public policies.
 */

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
} as const;

export function isSupabaseReadConfigured(): boolean {
  return Boolean(url && publishableKey);
}

export function isSupabaseWriteConfigured(): boolean {
  return Boolean(url && secretKey);
}

export function getPublicClient(): SupabaseClient | null {
  if (!url || !publishableKey) return null;
  return createClient(url, publishableKey, options);
}

let admin: SupabaseClient | null = null;

export function getAdminClient(): SupabaseClient | null {
  if (!url || !secretKey) return null;
  admin ??= createClient(url, secretKey, options);
  return admin;
}
