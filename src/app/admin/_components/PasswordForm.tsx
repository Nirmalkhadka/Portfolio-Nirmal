"use client";

import { useActionState } from "react";
import { changePassword, type FormState } from "@/app/admin/actions";
import { errorText, inputClass } from "@/app/admin/_components/ui";

const initial: FormState = { status: "idle", message: "" };

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  const invalid = state.status === "error";

  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <label htmlFor="password" className="font-medium">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
          className={inputClass}
          aria-invalid={invalid}
          aria-describedby="password-hint password-result"
        />
        <p id="password-hint" className="mt-1.5 text-[0.9rem] text-silt">
          At least 12 characters. A few unrelated words work well.
        </p>
      </div>
      <div>
        <label htmlFor="confirm" className="font-medium">
          Confirm new password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          className={inputClass}
          aria-invalid={invalid}
          aria-describedby="password-result"
        />
      </div>
      <p
        id="password-result"
        role={invalid ? "alert" : "status"}
        className={`min-h-6 ${invalid ? errorText : "text-water"}`}
      >
        {state.message}
      </p>
      <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
        {pending ? "Changing password…" : "Change password"}
      </button>
    </form>
  );
}
