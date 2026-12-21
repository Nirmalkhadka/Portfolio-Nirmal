"use client";

import { useEffect, type AnchorHTMLAttributes } from "react";
import { track } from "@/lib/track";
import type { AnalyticsEvent } from "@/lib/types";

export function PageViewTracker() {
  useEffect(() => {
    track("page_view");
  }, []);
  return null;
}

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: AnalyticsEvent;
  target_id?: string;
};

/** An <a> that records a click event before the browser follows it. */
export function TrackedLink({ event, target_id, onClick, ...props }: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track(event, target_id ?? props.href);
        onClick?.(e);
      }}
    />
  );
}
