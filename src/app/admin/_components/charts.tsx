/**
 * Server-rendered charts for the admin analytics page. Plain HTML + CSS, no
 * chart library and no client JavaScript. Hover and keyboard focus show the
 * same readout; every value is also in a label or a table.
 *
 * Palette (validated for the ridge surface #17262A, dark mode):
 *   slot 1 #2A8CC0 (blue)   slot 2 #C98A1B (amber)
 * Text never takes a series color; labels inside fills use the night ink.
 */
import { formatCount } from "@/lib/admin/format";

export const SERIES_1 = "#2A8CC0";
export const SERIES_2 = "#C98A1B";

// ---------------------------------------------------------------------------
// Stat tile
// ---------------------------------------------------------------------------

export function StatTile({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-ridge px-5 py-4">
      <p className="text-[0.95rem] text-silt">{label}</p>
      <p className="mt-1 text-[2rem] font-semibold leading-tight tracking-tight">{formatCount(value)}</p>
      {note ? <p className="mt-0.5 text-[0.85rem] text-silt">{note}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Daily views: single-series column chart
// ---------------------------------------------------------------------------

function niceMax(max: number): { top: number; step: number } {
  if (max <= 4) return { top: 4, step: 1 };
  const rough = max / 4;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? rough;
  return { top: Math.ceil(max / step) * step, step };
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

function asDate(day: string) {
  return new Date(`${day}T00:00:00Z`);
}

export function DailyViewsChart({ data }: { data: { day: string; views: number }[] }) {
  const max = Math.max(0, ...data.map((d) => d.views));
  const { top, step } = niceMax(max);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const peakIndex = max > 0 ? data.findIndex((d) => d.views === max) : -1;
  const short = data.length <= 7;
  const n = data.length;

  return (
    <figure className="m-0">
      <div className="flex gap-3">
        {/* y axis */}
        <div aria-hidden className="relative h-48 w-8 shrink-0 text-right text-[0.75rem] tabular-nums text-silt">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 leading-none"
              style={{ bottom: `${(t / top) * 100}%`, transform: "translateY(50%)" }}
            >
              {formatCount(t)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          {/* gridlines */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48">
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute inset-x-0 border-t border-line"
                style={{ bottom: `${(t / top) * 100}%` }}
              />
            ))}
          </div>

          {/* columns */}
          <ol className="relative flex h-48 items-end gap-[2px]" aria-label="Page views per day">
            {data.map((d, i) => {
              const h = (d.views / top) * 100;
              const align = i < n / 4 ? "left-0" : i > (3 * n) / 4 ? "right-0" : "left-1/2 -translate-x-1/2";
              const label = `${dayLabel.format(asDate(d.day))}: ${formatCount(d.views)} ${d.views === 1 ? "view" : "views"}`;
              return (
                <li
                  key={d.day}
                  tabIndex={0}
                  aria-label={label}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center outline-none"
                >
                  {d.views > 0 ? (
                    <span
                      className="block w-full max-w-6 rounded-t-[4px] transition-[filter] group-hover:brightness-125 group-focus-visible:brightness-125"
                      style={{ height: `${h}%`, background: SERIES_1 }}
                    />
                  ) : null}
                  {i === peakIndex ? (
                    <span
                      aria-hidden
                      className="absolute left-1/2 -translate-x-1/2 text-[0.75rem] font-semibold tabular-nums text-husk group-hover:invisible group-focus-visible:invisible"
                      style={{ bottom: `calc(${h}% + 4px)` }}
                    >
                      {formatCount(d.views)}
                    </span>
                  ) : null}
                  {/* readout */}
                  <span
                    role="tooltip"
                    className={`pointer-events-none invisible absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg border border-line bg-night px-3 py-2 text-[0.85rem] shadow-lg group-hover:visible group-focus-visible:visible ${align}`}
                  >
                    <span className="block font-semibold tabular-nums text-husk">
                      {formatCount(d.views)} {d.views === 1 ? "view" : "views"}
                    </span>
                    <span className="block text-silt">
                      {weekday.format(asDate(d.day))} {dayLabel.format(asDate(d.day))}
                    </span>
                  </span>
                  {/* the focus ring for keyboard users */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-md ring-gham group-focus-visible:ring-2"
                  />
                </li>
              );
            })}
          </ol>

          {/* x axis labels: every day for a week; otherwise weekly ticks plus the last day
              (on phones only the first, middle and last, so they never collide) */}
          <div aria-hidden className="relative mt-2 h-4 text-[0.75rem] text-silt">
            {data.map((d, i) => {
              const last = i === n - 1;
              const weekly = i % 7 === 0 && n - 1 - i >= 4;
              if (!short && !last && !weekly) return null;
              const phone = short || i === 0 || last || i === 14;
              const center = ((i + 0.5) / n) * 100;
              const pos =
                i === 0 && !short
                  ? { left: 0 }
                  : last && !short
                    ? { right: 0 }
                    : { left: `${center}%`, transform: "translateX(-50%)" };
              return (
                <span
                  key={d.day}
                  className={`absolute top-0 whitespace-nowrap ${phone ? "" : "max-sm:hidden"}`}
                  style={pos}
                >
                  {short ? weekday.format(asDate(d.day)) : dayLabel.format(asDate(d.day))}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <details className="mt-5 text-[0.95rem]">
        <summary className="cursor-pointer text-silt hover:text-husk">Show as a table</summary>
        <table className="mt-3 w-full max-w-sm text-left tabular-nums">
          <thead className="text-silt">
            <tr>
              <th scope="col" className="py-1.5 font-normal">Day</th>
              <th scope="col" className="py-1.5 text-right font-normal">Views</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[...data].reverse().map((d) => (
              <tr key={d.day}>
                <td className="py-1.5">
                  {weekday.format(asDate(d.day))} {dayLabel.format(asDate(d.day))}
                </td>
                <td className="py-1.5 text-right">{formatCount(d.views)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Ranked horizontal bars (one hue, largest first, value at the tip)
// ---------------------------------------------------------------------------

export function RankedBars({
  items,
  unit,
  empty,
}: {
  items: { label: string; value: number; hint?: string }[];
  unit: [singular: string, plural: string];
  empty: string;
}) {
  if (!items.length) return <p className="text-silt">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value));

  return (
    <ol className="space-y-3.5">
      {items.map((item) => {
        const pct = (item.value / max) * 100;
        const text = `${formatCount(item.value)} ${item.value === 1 ? unit[0] : unit[1]}`;
        return (
          <li key={item.label} className="grid gap-1.5 sm:grid-cols-[minmax(0,11rem)_1fr] sm:items-center sm:gap-4">
            <span className="min-w-0 truncate text-[0.95rem]" title={item.hint ?? item.label}>
              {item.label}
            </span>
            <span className="flex items-center gap-2.5" aria-label={`${item.label}: ${text}`}>
              <span className="flex min-w-0 flex-1 items-center">
                <span
                  aria-hidden
                  className="block h-3.5 rounded-r-[4px]"
                  style={{ width: `max(${pct}%, 3px)`, background: SERIES_1 }}
                  title={`${item.label}: ${text}`}
                />
                <span aria-hidden className="ml-2.5 shrink-0 text-[0.875rem] tabular-nums text-husk">
                  {formatCount(item.value)}
                </span>
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Device split: tall segmented bar (one whole, two parts) + legend
// ---------------------------------------------------------------------------

export function DeviceSplit({ desktop, mobile }: { desktop: number; mobile: number }) {
  const total = desktop + mobile;
  if (!total) return <p className="text-silt">No page views in this period yet.</p>;
  const parts = [
    { name: "Desktop", value: desktop, color: SERIES_1 },
    { name: "Mobile", value: mobile, color: SERIES_2 },
  ].filter((p) => p.value > 0);
  const share = (v: number) => Math.round((v / total) * 100);

  return (
    <div>
      <div
        role="img"
        aria-label={parts.map((p) => `${p.name} ${share(p.value)}% (${formatCount(p.value)} views)`).join(", ")}
        className="flex h-7 gap-[2px]"
      >
        {parts.map((p) => (
          <span
            key={p.name}
            title={`${p.name}: ${share(p.value)}%, ${formatCount(p.value)} views`}
            className="flex h-full items-center overflow-visible rounded-[4px] px-2 text-[0.8rem] font-semibold text-night"
            style={{ width: `${(p.value / total) * 100}%`, background: p.color }}
          >
            {share(p.value) >= 12 ? `${share(p.value)}%` : ""}
          </span>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem]">
        {parts.map((p) => (
          <li key={p.name} className="flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[3px]" style={{ background: p.color }} />
            {p.name}
            <span className="tabular-nums text-silt">
              {formatCount(p.value)} {p.value === 1 ? "view" : "views"}
              {share(p.value) < 12 ? ` · ${share(p.value)}%` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
