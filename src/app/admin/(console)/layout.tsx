import { Suspense } from "react";
import { AdminNav, AdminNavFallback } from "@/app/admin/_components/AdminNav";
import { NewBadge } from "@/app/admin/_components/NewBadge";

export const instant = false;

export default function ConsoleLayout({ children }: LayoutProps<"/admin">) {
  const badge = (
    <Suspense fallback={null}>
      <NewBadge />
    </Suspense>
  );
  return (
    <>
      <Suspense fallback={<AdminNavFallback badge={badge} />}>
        <AdminNav badge={badge} />
      </Suspense>
      <main id="main" className="shell pb-20 pt-8 sm:pt-10">
        {children}
      </main>
    </>
  );
}
