"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContact, type ContactField, type ContactState } from "@/app/actions/contact";

const initialState: ContactState = { status: "idle", message: "" };

// Edge border holds 3:1 against the night field and the ridge panel (WCAG 1.4.11);
// placeholder is full silt (6.7:1) so the hint stays readable.
const fieldClass =
  "mt-2 block min-h-12 w-full rounded-lg border border-edge bg-night px-4 py-3 leading-normal text-husk placeholder:text-silt transition-colors hover:border-silt focus:border-gham focus-visible:outline-offset-0 aria-[invalid=true]:border-[#e8806a]";

// Native select with the arrow redrawn (.select-field), so it matches the text fields.
const selectClass = `${fieldClass} select-field pr-11`;

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-[0.95rem] text-[#f19a86]">
      {error}
    </p>
  );
}

const FIELD_ORDER: ContactField[] = ["name", "email", "company", "opportunity", "message"];

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialState);
  // When the visitor first interacted. Kept in a ref because React resets the
  // form (and the hidden input) after each submit.
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed submit, move focus to the first field that needs fixing so
  // keyboard and screen-reader users land on the problem, not the page body.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = FIELD_ORDER.find((f) => state.fieldErrors?.[f]);
    const target = first ? formRef.current?.elements.namedItem(first) : null;
    if (target instanceof HTMLElement) target.focus();
  }, [state]);

  const v = state.values ?? {};
  const err = (f: ContactField) => state.fieldErrors?.[f];
  const a11y = (f: ContactField) => ({
    "aria-invalid": Boolean(err(f)),
    "aria-describedby": err(f) ? `${f}-error` : undefined,
  });

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-2xl border border-gham/50 bg-night p-8">
        <p className="text-[1.35rem] font-semibold">Message sent</p>
        <p className="mt-2 text-silt">{state.message}</p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-5"
      noValidate
      onFocusCapture={(e) => {
        // Instant submissions with no prior interaction are bots.
        startedAt.current ||= Date.now();
        const field = e.currentTarget.elements.namedItem("started_at") as HTMLInputElement | null;
        if (field) field.value = String(startedAt.current);
      }}
    >
      <input type="hidden" name="started_at" defaultValue="" />
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="font-medium">
            Your name
          </label>
          <input id="name" name="name" required autoComplete="name" defaultValue={v.name} className={fieldClass} {...a11y("name")} />
          <FieldError id="name-error" error={err("name")} />
        </div>
        <div>
          <label htmlFor="email" className="font-medium">
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={v.email}
            className={fieldClass}
            {...a11y("email")}
          />
          <FieldError id="email-error" error={err("email")} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="font-medium">
            Company <span className="text-silt">(optional)</span>
          </label>
          <input
            id="company"
            name="company"
            autoComplete="organization"
            defaultValue={v.company}
            className={fieldClass}
            {...a11y("company")}
          />
          <FieldError id="company-error" error={err("company")} />
        </div>
        <div>
          <label htmlFor="opportunity" className="font-medium">
            Type of role
          </label>
          <select
            id="opportunity"
            name="opportunity"
            defaultValue={v.opportunity ?? "full_time"}
            className={selectClass}
            {...a11y("opportunity")}
          >
            <option value="full_time">Full-time</option>
            <option value="contract">Contract</option>
            <option value="freelance">Freelance project</option>
            <option value="internship">Internship</option>
            <option value="other">Something else</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          defaultValue={v.message}
          placeholder="The role, the team, and how to reach you"
          className={`${fieldClass} resize-y`}
          {...a11y("message")}
        />
        <FieldError id="message-error" error={err("message")} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? "Sending message…" : "Send message"}
        </button>
        <p aria-live="polite" className={state.status === "error" ? "text-[#f19a86]" : "text-silt"}>
          {state.message}
        </p>
      </div>
    </form>
  );
}
