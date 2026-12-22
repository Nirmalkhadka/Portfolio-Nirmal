/**
 * Supabase connection settings. Server-only by convention: neither value has a
 * NEXT_PUBLIC_ prefix, so neither is bundled for the browser. Kept free of the
 * "server-only" import so proxy.ts can use it too.
 */
export function supabaseEnv(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}
