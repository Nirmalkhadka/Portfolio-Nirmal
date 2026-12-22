"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";

type Section = "inbox" | "analytics" | "settings" | null;

const links = [
  { href: "/admin", label: "Inbox", section: "inbox" },
  { href: "/admin/analytics", label: "Analytics", section: "analytics" },
  { href: "/admin/settings", label: "Settings", section: "settings" },
] as const;

function sectionOf(pathname: string): Section {
  if (pathname.startsWith("/admin/analytics")) return "analytics";
  if (pathname.startsWith("/admin/settings")) return "settings";
  if (pathname === "/admin" || pathname.startsWith("/admin/messages")) return "inbox";
  return null;
}

export function AdminNav({ badge }: { badge: ReactNode }) {
  return <Bar active={sectionOf(usePathname())} badge={badge} />;
}

export function AdminNavFallback({ badge }: { badge: ReactNode }) {
  return <Bar active={null} badge={badge} />;
}

function Bar({ active, badge }: { active: Section; badge: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-night/90 backdrop-blur-md">
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-0 sm:h-16 sm:flex-nowrap">
        <Link
          href="/admin"
          className="flex h-14 items-center gap-2.5 font-semibold tracking-tight sm:h-auto"
        >
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-md bg-gham text-[0.8rem] font-bold text-night"
          >
            NK
          </span>
          <span>Admin</span>
        </Link>

        <nav
          aria-label="Admin"
          className="order-last -mx-1 flex w-full gap-1 overflow-x-auto pb-2 sm:order-none sm:mx-0 sm:w-auto sm:pb-0"
        >
          {links.map((l) => {
            const current = active === l.section;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={current ? "page" : undefined}
                className={`inline-flex h-10 shrink-0 items-center rounded-lg px-3 text-[0.95rem] transition-colors ${
                  current
                    ? "bg-ridge-2 font-semibold text-husk"
                    : "text-silt hover:bg-ridge hover:text-husk"
                }`}
              >
                {l.label}
                {l.section === "inbox" ? badge : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 text-[0.95rem]">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-lg px-3 text-silt transition-colors hover:bg-ridge hover:text-husk"
          >
            View site
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-lg px-3 text-silt transition-colors hover:bg-ridge hover:text-husk"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
