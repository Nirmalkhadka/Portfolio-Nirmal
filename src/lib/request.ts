import "server-only";
import { createHash } from "node:crypto";

/** Hash the client IP so it can be used for rate limiting without storing it. */
export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = process.env.IP_HASH_SALT ?? "portfolio";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export function clientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip");
}

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit/i;

export function isBot(userAgent: string | null): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

export function deviceFrom(userAgent: string | null): "mobile" | "desktop" {
  return userAgent && /mobile|android|iphone|ipad/i.test(userAgent) ? "mobile" : "desktop";
}
