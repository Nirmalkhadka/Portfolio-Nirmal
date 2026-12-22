"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn !min-h-10 !px-4 bg-[#e8806a] text-night hover:bg-[#f19a86] disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete permanently"}
    </button>
  );
}

/** Two-step delete: the first click asks for confirmation. */
export function DeleteMessage({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="btn btn-ghost !min-h-10 !px-4 text-[#f19a86] hover:!border-[#e8806a]"
      >
        Delete
      </button>
    );
  }

  return (
    <form
      action={action}
      role="group"
      aria-label="Confirm delete"
      className="flex w-full flex-wrap items-center gap-3 rounded-xl border border-[#e8806a]/50 bg-night p-4"
    >
      <p className="w-full text-[0.95rem] sm:w-auto sm:flex-1">
        Delete this message? This can&apos;t be undone.
      </p>
      <ConfirmButton />
      <button
        type="button"
        autoFocus
        onClick={() => setConfirming(false)}
        className="btn btn-ghost !min-h-10 !px-4"
      >
        Cancel
      </button>
    </form>
  );
}
