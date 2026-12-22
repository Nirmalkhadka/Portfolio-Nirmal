/** Formatting helpers for the admin area. Pure functions, no I/O. */

export const ADMIN_TIME_ZONE = "Asia/Kathmandu";

export const OPPORTUNITY_LABELS: Record<string, string> = {
  full_time: "Full-time",
  contract: "Contract",
  freelance: "Freelance project",
  internship: "Internship",
  other: "Something else",
};

export function opportunityLabel(value: string): string {
  return OPPORTUNITY_LABELS[value] ?? value;
}

const absoluteFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: ADMIN_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** "21 Dec 2026, 18:04 NPT" (Nepal time). */
export function formatAbsolute(iso: string): string {
  return `${absoluteFmt.format(new Date(iso))} NPT`;
}

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: ADMIN_TIME_ZONE,
  day: "numeric",
  month: "short",
});

/** Short date for list rows when a message is older than a week. */
export function formatShortDate(iso: string): string {
  return dayFmt.format(new Date(iso));
}

/** "just now", "12 min ago", "3 h ago", "2 days ago", then "14 Dec". */
export function formatRelative(iso: string, now: number): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return d === 1 ? "yesterday" : `${d} days ago`;
  return formatShortDate(iso);
}

/** YYYY-MM-DD of a timestamp in Nepal time. */
export function kathmanduDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ADMIN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** First non-empty line, trimmed to a preview length. */
export function firstLine(text: string, max = 140): string {
  const line = text.split(/\r?\n/).find((l) => l.trim())?.trim() ?? "";
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}

/** "iPhone · Safari", "Windows · Chrome", "Unknown device". */
export function describeDevice(userAgent: string | null): string {
  if (!userAgent) return "Unknown device";
  const ua = userAgent;
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? /Mobile/.test(ua)
          ? "Android phone"
          : "Android tablet"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /CrOS/.test(ua)
              ? "ChromeOS"
              : /Linux/.test(ua)
                ? "Linux"
                : null;
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\/|FxiOS/.test(ua)
        ? "Firefox"
        : /SamsungBrowser/.test(ua)
          ? "Samsung Internet"
          : /Chrome\/|CriOS/.test(ua)
            ? "Chrome"
            : /Safari\//.test(ua)
              ? "Safari"
              : null;
  const parts = [os, browser].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Unknown device";
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

/** Make a pasted or recorded path readable: drop the site origin. */
export function displayPath(value: string | null): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    return `${u.pathname}${u.search}${u.hash}` || "/";
  } catch {
    return value;
  }
}
