import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { TerraceFallback } from "@/components/hero/TerraceFallback";

export const metadata: Metadata = {
  title: "Page not found",
  description: `This page does not exist. Visit ${profile.name}'s portfolio home page.`,
};

// Server-only on purpose: the root not-found ships with every route, so it
// imports no client components.
export default function NotFound() {
  return (
    <>
      <header className="border-b border-line/60">
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link href="/" className="font-semibold tracking-tight">
            {profile.name}
          </Link>
          <a href={profile.cvPath} target="_blank" rel="noopener" className="btn btn-ghost !min-h-10 !px-4 text-sm">
            View CV
          </a>
        </div>
      </header>

      <main id="main" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
        <div className="shell flex flex-1 flex-col justify-center pb-10 pt-16 md:py-20">
          <p className="text-silt">Error 404</p>
          <h1 className="display mt-4 max-w-[9ch]">Page not found</h1>
          <p className="mt-6 max-w-[32rem] text-[clamp(1.15rem,2vw,1.35rem)] leading-snug">
            The link may be old or mistyped. Everything about my work, from Super Krishak to my CV, is on the
            home page.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">
              Go to the home page
            </Link>
            <a href={`mailto:${profile.email}`} className="btn btn-ghost">
              Email me
            </a>
          </div>
          <p className="mt-6 text-silt">
            Or{" "}
            <a href={profile.cvPath} download className="link text-husk">
              download my CV (PDF)
            </a>
            .
          </p>
        </div>
        {/* In flow under the copy on phones; its own column from md up. */}
        <TerraceFallback className="pointer-events-none -z-10 -mb-[10%] ml-[8%] w-[110%] max-w-none shrink-0 opacity-45 md:absolute md:bottom-[-8%] md:right-[-6%] md:m-0 md:w-[58%] md:opacity-60" />
      </main>
    </>
  );
}
