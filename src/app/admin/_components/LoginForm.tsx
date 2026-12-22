"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/admin/actions";
import { errorText, inputClass } from "@/app/admin/_components/ui";

const initial: SignInState = { status: "idle", message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, initial);
  const message = state.status === "error" ? state.message : "";
  const invalid = state.status === "error";

  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <label htmlFor="email" className="font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={inputClass}
          aria-invalid={invalid}
          aria-describedby={message ? "login-error" : undefined}
        />
      </div>
      <div>
        <label htmlFor="password" className="font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
          aria-invalid={invalid}
          aria-describedby={message ? "login-error" : undefined}
        />
      </div>
      <p id="login-error" role="alert" className={`min-h-6 ${errorText}`}>
        {message}
      </p>
      <button type="submit" disabled={pending} className="btn btn-primary w-full justify-center disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
