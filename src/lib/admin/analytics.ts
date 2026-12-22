import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { kathmanduDay } from "@/lib/admin/format";

export const RANGES = [7, 30] as const;
export type RangeDays = (typeof RANGES)[number];

export function parseRange(value: unknown): RangeDays {
  return value === "7" ? 7 : 30;
}

type EventRow = {
  event_type: string;
  target: string | null;
  referrer: string | null;
  session_id: string | null;
  device: string | null;
  created_at: string;
};

export type Ranked = { label: string; value: number };

export type AnalyticsSummary = {
  days: RangeDays;
  pageViews: number;
  sessions: number;
  cvDownloads: number;
  contactClicks: number;
  projectClicks: Ranked[];
  devices: { mobile: number; desktop: number };
  referrers: Ranked[];
  daily: { day: string; views: number }[];
  truncated: boolean;
};

const PAGE = 1000; // PostgREST's default max rows per request
const MAX_PAGES = 50;
const COLUMNS = "event_type,target,referrer,session_id,device,created_at";

/** Reads every event in the window, a page at a time. */
async function loadEvents(
  supabase: SupabaseClient,
  sinceIso: string,
): Promise<{ rows: EventRow[]; truncated: boolean; error: string | null }> {
  const base = () =>
    supabase
      .from("analytics_events")
      .select(COLUMNS, { count: "exact" })
      .gte("created_at", sinceIso)
      .order("id", { ascending: true });

  const first = await base().range(0, PAGE - 1);
  if (first.error) return { rows: [], truncated: false, error: first.error.message };

  const total = first.count ?? first.data.length;
  const pages = Math.min(Math.ceil(total / PAGE), MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      base().range((i + 1) * PAGE, (i + 2) * PAGE - 1),
    ),
  );
  const rows = [first.data, ...rest.map((r) => r.data ?? [])].flat() as EventRow[];
  return { rows, truncated: total > rows.length, error: null };
}

function rank(map: Map<string, number>, limit: number): Ranked[] {
  return [...map]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .slice(0, limit);
}

function referrerLabel(referrer: string | null, ownHosts: Set<string>): string | null {
  if (!referrer) return "Direct or unknown";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (ownHosts.has(host)) return null; // internal navigation
    return host;
  } catch {
    return "Direct or unknown";
  }
}

export async function getAnalytics(
  supabase: SupabaseClient,
  days: RangeDays,
  now: number,
  ownHosts: string[],
): Promise<{ summary: AnalyticsSummary | null; error: string | null }> {
  // Window: today plus the previous (days - 1) days, in Nepal time.
  const dayKeys = Array.from({ length: days }, (_, i) =>
    kathmanduDay(new Date(now - (days - 1 - i) * 86_400_000)),
  );
  // Start a little early, then filter by Nepal day so the edges are exact.
  const since = new Date(now - (days + 1) * 86_400_000).toISOString();
  const { rows: all, truncated, error } = await loadEvents(supabase, since);
  if (error) return { summary: null, error };

  const inWindow = new Set(dayKeys);
  const rows = all.filter((r) => inWindow.has(kathmanduDay(new Date(r.created_at))));
  const own = new Set(ownHosts.map((h) => h.replace(/^www\./, "")));

  const sessions = new Set<string>();
  const projects = new Map<string, number>();
  const referrers = new Map<string, number>();
  const daily = new Map(dayKeys.map((d) => [d, 0]));
  const devices = { mobile: 0, desktop: 0 };
  let pageViews = 0;
  let cvDownloads = 0;
  let contactClicks = 0;

  for (const r of rows) {
    if (r.session_id && r.session_id !== "anon") sessions.add(r.session_id);
    switch (r.event_type) {
      case "page_view": {
        pageViews++;
        const day = kathmanduDay(new Date(r.created_at));
        daily.set(day, (daily.get(day) ?? 0) + 1);
        if (r.device === "mobile") devices.mobile++;
        else devices.desktop++;
        const ref = referrerLabel(r.referrer, own);
        if (ref) referrers.set(ref, (referrers.get(ref) ?? 0) + 1);
        break;
      }
      case "project_click":
        if (r.target) projects.set(r.target, (projects.get(r.target) ?? 0) + 1);
        break;
      case "cv_download":
        cvDownloads++;
        break;
      case "contact_click":
        contactClicks++;
        break;
    }
  }

  return {
    summary: {
      days,
      pageViews,
      sessions: sessions.size,
      cvDownloads,
      contactClicks,
      projectClicks: rank(projects, 10),
      devices,
      referrers: rank(referrers, 8),
      daily: dayKeys.map((day) => ({ day, views: daily.get(day) ?? 0 })),
      truncated,
    },
    error: null,
  };
}
