import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/app/admin/_components/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

const NOTICES: Record<string, string> = {
  no_access: "This account doesn't have admin access.",
};

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-[24rem]">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-lg bg-gham text-[0.9rem] font-bold text-night"
          >
            NK
          </span>
          <p className="text-silt">Portfolio admin</p>
        </div>
        <h1 className="mt-6 text-[2rem] font-semibold leading-tight tracking-tight">Sign in</h1>
        <p className="mt-2 text-silt">Read and answer messages from the contact form.</p>

        <div className="mt-8 rounded-2xl border border-line bg-ridge p-6 sm:p-7">
          {isSupabaseConfigured() ? (
            <>
              <Suspense fallback={null}>
                <Notice searchParams={searchParams} />
              </Suspense>
              <LoginForm />
            </>
          ) : (
            <p className="text-silt">
              Sign-in isn&apos;t set up yet. Add <code className="text-husk">SUPABASE_URL</code> and{" "}
              <code className="text-husk">SUPABASE_PUBLISHABLE_KEY</code> to the environment, then
              redeploy.
            </p>
          )}
        </div>

        <p className="mt-6 text-center">
          <Link href="/" className="link text-silt hover:text-husk">
            Back to the site
          </Link>
        </p>
      </div>
    </main>
  );
}

/** Message from proxy.ts, e.g. after a non-admin account was signed out. */
async function Notice({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  const notice = typeof error === "string" ? NOTICES[error] : undefined;
  if (!notice) return null;
  return (
    <p role="status" className="mb-5 rounded-lg border border-[#e8806a]/50 bg-night px-4 py-3 text-[#f19a86]">
      {notice}
    </p>
  );
}
