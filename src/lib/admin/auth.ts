import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/session";

export type Admin = { id: string; email: string | null };

/**
 * Data Access Layer for the admin area. Every admin page and action calls
 * requireAdmin() itself; proxy.ts only does the early redirect.
 *
 * Returns the admin plus a client that carries their session, so Row Level
 * Security (private.is_admin()) grants the reads and writes.
 */
export const getAdminSession = cache(
  async (): Promise<{ admin: Admin; supabase: SupabaseClient } | null> => {
    const supabase = await createSessionClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (error || !claims?.sub) return null;

    const { data: row } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", claims.sub)
      .maybeSingle();
    if (!row) return null;

    return {
      admin: { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null },
      supabase,
    };
  },
);

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
