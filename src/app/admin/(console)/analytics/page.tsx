import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DailyViewsChart, DeviceSplit, RankedBars, StatTile } from "@/app/admin/_components/charts";
import { getAnalytics, parseRange, RANGES, type RangeDays } from "@/lib/admin/analytics";
import { requireAdmin } from "@/lib/admin/auth";
import { getProjects } from "@/lib/data";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Analytics" };
export const instant = false;

type SearchParams = PageProps<"/admin/analytics">["searchParams"];

export default function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  return (
    <>
      <h1 className="text-[2rem] font-semibold leading-tight tracking-tight sm:text-[2.4rem]">
        Analytics
      </h1>
      <p className="mt-2 text-silt">
        First-party events from the portfolio. Bots and visitors with Do Not Track are not counted.
      </p>
      <Suspense fallback={<AnalyticsSkeleton />}>
        <Analytics searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function load(searchParams: SearchParams) {
  const sp = await searchParams;
  const days = parseRange(Array.isArray(sp.range) ? sp.range[0] : sp.range);
  const { supabase } = await requireAdmin();
  const h = await headers();
  const ownHosts = [new URL(siteUrl).hostname, h.get("host")?.split(":")[0] ?? "", "localhost"].filter(
    Boolean,
  );
  const [result, projects] = await Promise.all([
    getAnalytics(supabase, days, Date.now(), ownHosts),
    getProjects(),
  ]);
  const titles = new Map(projects.map((p) => [p.slug, p.title]));
  return { days, ...result, titles };
}

function RangeTabs({ days }: { days: RangeDays }) {
  return (
    <nav aria-label="Date range" className="flex gap-1">
      {RANGES.map((r) => {
        const current = r === days;
        return (
          <Link
            key={r}
            href={r === 30 ? "/admin/analytics" : `/admin/analytics?range=${r}`}
            aria-current={current ? "page" : undefined}
            className={`inline-flex h-10 items-center rounded-full border px-4 text-[0.95rem] transition-colors ${
              current
                ? "border-husk bg-husk font-semibold text-night"
                : "border-line text-silt hover:border-silt hover:text-husk"
            }`}
          >
            Last {r} days
          </Link>
        );
      })}
    </nav>
  );
}

function Card({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  const id = `card-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={`rounded-2xl border border-line bg-ridge p-5 sm:p-6 ${className}`}>
      <h2 id={id} className="text-[1.1rem] font-semibold">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

async function Analytics({ searchParams }: { searchParams: SearchParams }) {
  const { days, summary, error, titles } = await load(searchParams);

  if (error || !summary) {
    return (
      <>
        <div className="mt-8">
          <RangeTabs days={days} />
        </div>
        <p role="alert" className="mt-6 rounded-lg border border-[#e8806a]/50 px-4 py-3 text-[#f19a86]">
          Couldn&apos;t load analytics. Refresh to try again.
        </p>
      </>
    );
  }

  const period = `Last ${days} days`;
  return (
    <>
      <div className="mt-8">
        <RangeTabs days={days} />
      </div>

      {summary.truncated ? (
        <p className="mt-4 text-[0.95rem] text-silt">
          Showing the first 50,000 events in this range.
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Page views" value={summary.pageViews} note={period} />
        <StatTile label="Unique sessions" value={summary.sessions} note={period} />
        <StatTile label="CV downloads" value={summary.cvDownloads} note={period} />
        <StatTile label="Contact clicks" value={summary.contactClicks} note={period} />
      </div>

      <div className="mt-3 grid gap-3">
        <Card title="Page views per day">
          {summary.pageViews === 0 ? (
            <p className="mb-4 text-silt">No page views in this period yet.</p>
          ) : null}
          <DailyViewsChart data={summary.daily} />
        </Card>

        <div className="grid gap-3 lg:grid-cols-2">
          <Card title="Project clicks">
            <RankedBars
              items={summary.projectClicks.map((p) => ({
                label: titles.get(p.label) ?? p.label,
                hint: p.label,
                value: p.value,
              }))}
              unit={["click", "clicks"]}
              empty="No project clicks in this period yet."
            />
          </Card>
          <Card title="Top referrers">
            <RankedBars
              items={summary.referrers}
              unit={["view", "views"]}
              empty="No outside referrers in this period yet."
            />
          </Card>
        </div>

        <Card title="Devices" className="lg:max-w-[calc(50%-0.375rem)]">
          <DeviceSplit desktop={summary.devices.desktop} mobile={summary.devices.mobile} />
        </Card>
      </div>
    </>
  );
}

function AnalyticsSkeleton() {
  return (
    <div aria-hidden className="mt-8 animate-pulse">
      <div className="flex gap-2">
        <div className="h-10 w-32 rounded-full bg-ridge" />
        <div className="h-10 w-32 rounded-full bg-ridge" />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[6.5rem] rounded-2xl bg-ridge" />
        ))}
      </div>
      <div className="mt-3 h-80 rounded-2xl bg-ridge" />
    </div>
  );
}
