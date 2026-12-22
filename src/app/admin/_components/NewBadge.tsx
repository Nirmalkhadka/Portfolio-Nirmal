import { getAdminSession } from "@/lib/admin/auth";
import { countNew } from "@/lib/admin/messages";

/** Count of new messages, shown next to "Inbox" in the top bar. */
export async function NewBadge() {
  const session = await getAdminSession();
  if (!session) return null;
  const n = await countNew(session.supabase);
  if (!n) return null;
  return (
    <span
      className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-gham px-1.5 text-[0.75rem] font-bold leading-5 text-night tabular-nums"
      aria-label={`${n} new`}
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}
