"use client";

import { useFormStatus } from "react-dom";

function Submit({ label, pendingLabel, primary }: { label: string; pendingLabel: string; primary?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`btn !min-h-10 !px-4 disabled:opacity-60 ${primary ? "btn-primary" : "btn-ghost"}`}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

/** A one-button form for a bound server action. */
export function ActionButton({
  action,
  label,
  pendingLabel,
  primary,
}: {
  action: () => Promise<void>;
  label: string;
  pendingLabel: string;
  primary?: boolean;
}) {
  return (
    <form action={action}>
      <Submit label={label} pendingLabel={pendingLabel} primary={primary} />
    </form>
  );
}
