"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { profile } from "@/content/profile";
import { clientIp, hashIp } from "@/lib/request";
import { getPublicClient } from "@/lib/supabase/server";

export type ContactField = "name" | "email" | "company" | "opportunity" | "message";

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
  values?: Partial<Record<ContactField, string>>;
};

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep your name under 120 characters."),
  email: z.email("Enter an email address like name@company.com.").max(254),
  company: z.string().trim().max(160, "Keep the company name under 160 characters.").optional(),
  opportunity: z.enum(["full_time", "contract", "freelance", "internship", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Add a few more details, at least 10 characters.")
    .max(5000, "Keep the message under 5,000 characters."),
});

const MIN_FILL_MS = 2500;

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim() || undefined,
    opportunity: String(formData.get("opportunity") ?? "full_time"),
    message: String(formData.get("message") ?? ""),
  };
  const values = { ...raw, company: raw.company ?? "" };

  // Hidden field that only bots fill in: pretend it worked so they move on.
  if (String(formData.get("website") ?? "")) {
    return { status: "success", message: "Thanks. Your message is in, and I'll reply by email." };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ContactField;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Check the highlighted fields.", fieldErrors, values };
  }

  // A valid form sent within seconds of first touching it is usually a bot,
  // but can be a person with autofill and a pasted message. Never drop it
  // silently: ask for a second click. The client keeps the original start
  // time, so the retry goes through.
  const startedAt = Number(formData.get("started_at") ?? 0);
  if (startedAt && Date.now() - startedAt < MIN_FILL_MS) {
    return {
      status: "error",
      message: "That was quick. Check your message, then press Send again.",
      values,
    };
  }

  const supabase = getPublicClient();
  if (!supabase) {
    return {
      status: "error",
      message: `The form isn't connected yet. Email me at ${profile.email} instead.`,
      values,
    };
  }

  const h = await headers();

  // Inserted with the publishable key. RLS allows the insert but not reads,
  // so no .select() here. A database trigger allows 3 messages per hashed IP
  // per 10 minutes and raises "rate_limited" after that.
  const { error } = await supabase.from("contact_submissions").insert({
    ...parsed.data,
    company: parsed.data.company || null,
    source_path: h.get("referer")?.slice(0, 300) ?? null,
    ip_hash: hashIp(clientIp(h)),
    user_agent: h.get("user-agent")?.slice(0, 300) ?? null,
  });

  if (error) {
    if (error.message === "rate_limited") {
      return {
        status: "error",
        message: `You've sent several messages in a few minutes. Try again later or email ${profile.email}.`,
        values,
      };
    }
    console.error("[contact] insert failed:", error.message);
    return {
      status: "error",
      message: `Your message didn't send. Try again, or email ${profile.email}.`,
      values,
    };
  }

  return {
    status: "success",
    message: `Thanks, ${parsed.data.name.split(" ")[0]}. Your message is in, and I'll reply to ${parsed.data.email}.`,
  };
}
