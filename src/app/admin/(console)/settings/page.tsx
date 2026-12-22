import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordForm } from "@/app/admin/_components/PasswordForm";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Settings" };
export const instant = false;

export default function SettingsPage() {
  return (
    <>
      <h1 className="text-[2rem] font-semibold leading-tight tracking-tight sm:text-[2.4rem]">
        Settings
      </h1>
      <div className="mt-8 grid max-w-[40rem] gap-6">
        <section aria-labelledby="account" className="rounded-2xl border border-line bg-ridge p-5 sm:p-7">
          <h2 id="account" className="text-[1.2rem] font-semibold">
            Account
          </h2>
          <Suspense fallback={<p className="mt-2 h-6 w-56 animate-pulse rounded bg-ridge-2" />}>
            <SignedInAs />
          </Suspense>
        </section>

        <section aria-labelledby="change-password" className="rounded-2xl border border-line bg-ridge p-5 sm:p-7">
          <h2 id="change-password" className="text-[1.2rem] font-semibold">
            Change password
          </h2>
          <p className="mt-1 text-silt">You stay signed in on this device.</p>
          <div className="mt-6">
            <PasswordForm />
          </div>
        </section>
      </div>
    </>
  );
}

async function SignedInAs() {
  const { admin } = await requireAdmin();
  return (
    <p className="mt-2 text-silt">
      Signed in as <span className="break-all text-husk">{admin.email ?? "your admin account"}</span>
    </p>
  );
}
