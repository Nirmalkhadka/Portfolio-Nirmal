import { z } from "zod";
import { deviceFrom, isBot } from "@/lib/request";
import { getPublicClient } from "@/lib/supabase/server";
import { ANALYTICS_EVENTS } from "@/lib/types";

const eventSchema = z.object({
  type: z.enum(ANALYTICS_EVENTS),
  target: z.string().max(200).optional(),
  path: z.string().max(300).optional(),
  referrer: z.string().max(500).optional(),
  sid: z.string().max(64).optional(),
});

/**
 * Lightweight first-party analytics. Accepts sendBeacon / fetch keepalive.
 * Inserted with the publishable key: RLS allows inserts, only admins can read.
 */
export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent");
  const supabase = getPublicClient();
  if (!supabase || isBot(userAgent)) return new Response(null, { status: 204 });

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Unknown event." }, { status: 400 });

  const { type, target, path, referrer, sid } = parsed.data;
  const { error } = await supabase.from("analytics_events").insert({
    event_type: type,
    target: target ?? null,
    path: path ?? null,
    referrer: referrer || null,
    session_id: sid ?? null,
    country: request.headers.get("x-vercel-ip-country"),
    device: deviceFrom(userAgent),
  });
  if (error) console.error("[track] insert failed:", error.message);

  return new Response(null, { status: 204 });
}
