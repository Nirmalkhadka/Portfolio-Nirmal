import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StatusPill } from "@/app/admin/_components/StatusPill";
import { requireAdmin } from "@/lib/admin/auth";
import { firstLine, formatAbsolute, formatRelative, opportunityLabel } from "@/lib/admin/format";
import {
  getStatusCounts,
  listMessages,
  PAGE_SIZE,
  parseFilter,
  type InboxFilter,
} from "@/lib/admin/messages";

export const metadata: Metadata = { title: "Inbox" };
export const instant = false;

const TABS: { value: InboxFilter; label: string }[] = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All" },
];

const NOTICES: Record<string, string> = {
  deleted: "Message deleted.",
  unread: "Marked as unread.",
  archived: "Message archived.",
};

type SearchParams = PageProps<"/admin">["searchParams"];

export default function InboxPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <h1 className="text-[2rem] font-semibold leading-tight tracking-tight sm:text-[2.4rem]">
        Inbox
      </h1>
      <Suspense fallback={<InboxSkeleton />}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function inboxHref(params: { status?: InboxFilter; q?: string; show?: number }) {
  const sp = new URLSearchParams();
  if (params.status && params.status !== "new") sp.set("status", params.status);
  if (params.q) sp.set("q", params.q);
  if (params.show && params.show > PAGE_SIZE) sp.set("show", String(params.show));
  const qs = sp.toString();
  return qs ? `/admin?${qs}` : "/admin";
}

async function loadInbox(searchParams: SearchParams) {
  const sp = await searchParams;
  const filter = parseFilter(one(sp.status) || "new");
  const q = one(sp.q).trim().slice(0, 80);
  const show = Math.min(Math.max(Number(one(sp.show)) || PAGE_SIZE, PAGE_SIZE), 500);
  const notice = NOTICES[one(sp.notice)];

  const { supabase } = await requireAdmin();
  const [counts, list] = await Promise.all([
    getStatusCounts(supabase),
    listMessages(supabase, { filter, q, limit: show }),
  ]);
  return { filter, q, show, notice, counts, list, now: Date.now() };
}

async function Inbox({ searchParams }: { searchParams: SearchParams }) {
  const { filter, q, show, notice, counts, list, now } = await loadInbox(searchParams);
  const { rows, total, error } = list;

  return (
    <>
      <p className="mt-2 text-silt">
        {counts.new === 0
          ? "No new messages."
          : counts.new === 1
            ? "1 new message."
            : `${counts.new} new messages.`}{" "}
        {counts.all} in total.
      </p>

      {notice ? (
        <p
          role="status"
          className="mt-6 rounded-lg border border-water/40 bg-ridge px-4 py-3 text-[0.95rem]"
        >
          {notice}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter messages" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {TABS.map((t) => {
            const current = t.value === filter;
            return (
              <Link
                key={t.value}
                href={inboxHref({ status: t.value, q })}
                aria-current={current ? "page" : undefined}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.95rem] transition-colors ${
                  current
                    ? "border-husk bg-husk font-semibold text-night"
                    : "border-line text-silt hover:border-silt hover:text-husk"
                }`}
              >
                {t.label}
                <span className={`tabular-nums ${current ? "text-night/70" : "text-silt/80"}`}>
                  {counts[t.value]}
                </span>
              </Link>
            );
          })}
        </nav>

        <form action="/admin" className="flex w-full gap-2 lg:w-[22rem]" role="search">
          {filter !== "new" ? <input type="hidden" name="status" value={filter} /> : null}
          <label htmlFor="q" className="sr-only">
            Search messages
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search messages"
            title="Searches name, email, company and message"
            className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-ridge px-3 text-[0.95rem] text-husk placeholder:text-silt/70 focus:border-gham focus:outline-none"
          />
          <button type="submit" className="btn btn-ghost !min-h-10 !px-4 text-[0.95rem]">
            Search
          </button>
        </form>
      </div>

      {q ? (
        <p className="mt-4 text-[0.95rem] text-silt">
          {total === 1 ? "1 result" : `${total} results`} for &ldquo;{q}&rdquo;.{" "}
          <Link href={inboxHref({ status: filter })} className="link text-husk">
            Clear search
          </Link>
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="mt-6 rounded-lg border border-[#e8806a]/50 px-4 py-3 text-[#f19a86]">
          Couldn&apos;t load messages. Refresh to try again.
        </p>
      ) : rows.length === 0 ? (
        <EmptyState filter={filter} searching={Boolean(q)} />
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {rows.map((m) => {
            const unread = m.status === "new";
            return (
              <li key={m.id}>
                <Link
                  href={`/admin/messages/${m.id}`}
                  prefetch={false}
                  className={`group relative grid gap-1 px-4 py-4 transition-colors focus-visible:z-10 sm:grid-cols-[1fr_auto] sm:gap-x-6 sm:px-5 ${
                    unread ? "bg-ridge hover:bg-ridge-2" : "hover:bg-ridge/70"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {unread ? (
                        <span aria-hidden className="size-2 shrink-0 rounded-full bg-gham" />
                      ) : null}
                      <span className={unread ? "font-semibold text-husk" : "font-medium text-husk/85"}>
                        {m.name}
                      </span>
                      {m.company ? <span className="text-silt">· {m.company}</span> : null}
                      <span className="sr-only">{unread ? "(unread)" : ""}</span>
                    </div>
                    <p className={`mt-1 truncate ${unread ? "text-husk/90" : "text-silt"}`}>
                      {firstLine(m.message)}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[0.875rem] text-silt sm:mt-0 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
                    <time dateTime={m.created_at} title={formatAbsolute(m.created_at)} className="tabular-nums">
                      {formatRelative(m.created_at, now)}
                    </time>
                    <span className="flex items-center gap-2">
                      <span className="rounded-md border border-line px-2 py-0.5 text-[0.8rem]">
                        {opportunityLabel(m.opportunity)}
                      </span>
                      {filter === "all" || filter !== m.status ? <StatusPill status={m.status} /> : null}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {rows.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[0.95rem] text-silt">
          <p>
            Showing {rows.length} of {total}
          </p>
          {total > rows.length ? (
            <Link
              href={inboxHref({ status: filter, q, show: show + PAGE_SIZE })}
              scroll={false}
              className="btn btn-ghost !min-h-10 !px-4"
            >
              Load {Math.min(PAGE_SIZE, total - rows.length)} more
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

function EmptyState({ filter, searching }: { filter: InboxFilter; searching: boolean }) {
  const text = searching
    ? "No messages match that search."
    : filter === "new"
      ? "You're all caught up. New messages from the contact form show up here."
      : filter === "all"
        ? "No messages yet. When someone uses the contact form, it lands here."
        : `No ${filter} messages.`;
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-line px-6 py-14 text-center text-silt">
      {text}
    </div>
  );
}

function InboxSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mt-3 h-5 w-48 rounded bg-ridge" />
      <div className="mt-8 flex gap-2">
        {TABS.map((t) => (
          <div key={t.value} className="h-10 w-24 rounded-full bg-ridge" />
        ))}
      </div>
      <div className="mt-6 space-y-px overflow-hidden rounded-2xl border border-line">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-[5.25rem] bg-ridge/60" />
        ))}
      </div>
    </div>
  );
}
