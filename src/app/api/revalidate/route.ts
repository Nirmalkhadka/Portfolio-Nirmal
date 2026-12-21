import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/**
 * On-demand refresh after editing projects or skills in Supabase.
 * Point a Supabase Database Webhook (projects + skills, insert/update/delete)
 * at POST /api/revalidate with header `x-revalidate-secret: <REVALIDATE_SECRET>`.
 * Without a webhook, edits still appear within about a minute.
 */
export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (
    !expected ||
    given.length !== expected.length ||
    !timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  ) {
    return Response.json({ error: "Invalid or missing x-revalidate-secret header." }, { status: 401 });
  }

  revalidateTag("projects", "max");
  revalidateTag("skills", "max");
  return Response.json({ revalidated: ["projects", "skills"], at: new Date().toISOString() });
}
