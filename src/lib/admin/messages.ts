import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export const MESSAGE_STATUSES = ["new", "read", "replied", "archived"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];
export type InboxFilter = MessageStatus | "all";

export const PAGE_SIZE = 25;

export type MessageSummary = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  opportunity: string;
  message: string;
  status: MessageStatus;
  created_at: string;
};

export type Message = MessageSummary & {
  source_path: string | null;
  user_agent: string | null;
};

export function isMessageStatus(value: unknown): value is MessageStatus {
  return typeof value === "string" && (MESSAGE_STATUSES as readonly string[]).includes(value);
}

export function parseFilter(value: unknown): InboxFilter {
  return value === "all" || isMessageStatus(value) ? value : "new";
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

/**
 * Turn free text into a safe PostgREST `or` filter value. Characters with a
 * meaning in the filter grammar or in LIKE patterns are dropped.
 */
export function searchPattern(q: string): string | null {
  const cleaned = q.replace(/[%_,()"'\\*:.]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return cleaned ? `"%${cleaned}%"` : null;
}

export async function getStatusCounts(
  supabase: SupabaseClient,
): Promise<Record<InboxFilter, number>> {
  const results = await Promise.all(
    MESSAGE_STATUSES.map((status) =>
      supabase
        .from("contact_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );
  const counts = { all: 0 } as Record<InboxFilter, number>;
  MESSAGE_STATUSES.forEach((status, i) => {
    counts[status] = results[i]!.count ?? 0;
    counts.all += counts[status];
  });
  return counts;
}

export async function countNew(supabase: SupabaseClient): Promise<number> {
  const { count } = await supabase
    .from("contact_submissions")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  return count ?? 0;
}

export async function listMessages(
  supabase: SupabaseClient,
  { filter, q, limit }: { filter: InboxFilter; q: string; limit: number },
): Promise<{ rows: MessageSummary[]; total: number; error: string | null }> {
  let query = supabase
    .from("contact_submissions")
    .select("id,name,email,company,opportunity,message,status,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  if (filter !== "all") query = query.eq("status", filter);
  const pattern = searchPattern(q);
  if (pattern) {
    query = query.or(
      ["name", "email", "company", "message"].map((c) => `${c}.ilike.${pattern}`).join(","),
    );
  }

  const { data, count, error } = await query;
  if (error) console.error("[admin] list messages:", error.message);
  return { rows: (data ?? []) as MessageSummary[], total: count ?? 0, error: error?.message ?? null };
}

export async function getMessage(supabase: SupabaseClient, id: string): Promise<Message | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from("contact_submissions")
    .select("id,name,email,company,opportunity,message,status,created_at,source_path,user_agent")
    .eq("id", id)
    .maybeSingle();
  if (error) console.error("[admin] get message:", error.message);
  return (data as Message | null) ?? null;
}
