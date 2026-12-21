import type { AnalyticsEvent } from "@/lib/types";

const SID_KEY = "nk_sid";

function sessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

/** Fire-and-forget event to /api/track. Never throws, never blocks navigation. */
export function track(type: AnalyticsEvent, target?: string) {
  if (typeof window === "undefined") return;
  if (navigator.doNotTrack === "1") return;
  const body = JSON.stringify({
    type,
    target,
    path: location.pathname,
    referrer: document.referrer.slice(0, 500),
    sid: sessionId(),
  });
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/track", blob)) {
      void fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  } catch {
    // Analytics must never break the page.
  }
}
