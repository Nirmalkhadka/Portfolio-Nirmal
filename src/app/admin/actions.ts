"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { isMessageStatus, isUuid, type MessageStatus } from "@/lib/admin/messages";
import { createSessionClient } from "@/lib/supabase/session";

export type FormState = { status: "idle" | "error" | "success"; message: string };
/** Sign-in state echoes the email back: React resets the form after each action. */
export type SignInState = FormState & { email?: string };

// ---------------------------------------------------------------------------
// Sign in / sign out
// ---------------------------------------------------------------------------

const signInSchema = z.object({
  email: z.email("Enter the email address of your admin account."),
  password: z.string().min(1, "Enter your password."),
});

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = signInSchema.safeParse({ email, password: String(formData.get("password") ?? "") });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]!.message, email };
  }

  const supabase = await createSessionClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Sign-in isn't set up. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.",
      email,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    const wrong = error?.code === "invalid_credentials" || error?.status === 400;
    if (!wrong) console.error("[admin] sign-in failed:", error?.code, error?.message);
    return {
      status: "error",
      message: wrong
        ? "Email or password is incorrect."
        : error?.status === 429
          ? "Too many sign-in attempts. Wait a few minutes and try again."
          : "Couldn't sign in right now. Try again in a minute.",
      email,
    };
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!adminRow) {
    await supabase.auth.signOut({ scope: "local" });
    return { status: "error", message: "This account doesn't have admin access.", email };
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

async function setStatus(id: string, status: MessageStatus) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("contact_submissions").update({ status }).eq("id", id);
  if (error) throw new Error(`Couldn't update the message: ${error.message}`);
  revalidatePath("/admin", "layout");
}

/** Bound per message: updateMessageStatus.bind(null, id, "replied"). */
export async function updateMessageStatus(id: string, status: MessageStatus) {
  if (!isUuid(id) || !isMessageStatus(status)) throw new Error("Invalid message or status.");
  await setStatus(id, status);
  // Back to the inbox after "mark unread": opening the message again would mark it read.
  if (status === "new") redirect("/admin?notice=unread");
  if (status === "archived") redirect("/admin?notice=archived");
}

export async function deleteMessage(id: string) {
  if (!isUuid(id)) throw new Error("Invalid message.");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
  if (error) throw new Error(`Couldn't delete the message: ${error.message}`);
  revalidatePath("/admin", "layout");
  redirect("/admin?notice=deleted");
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(12, "Use at least 12 characters.")
      .max(72, "Keep it under 72 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: "The two passwords don't match.",
    path: ["confirm"],
  });

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const parsed = passwordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]!.message };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    const message =
      error.code === "same_password"
        ? "That's your current password. Choose a new one."
        : error.code === "weak_password"
          ? "That password is too easy to guess. Try a longer one."
          : error.code === "reauthentication_needed"
            ? "Sign out, sign in again, then change your password."
            : "Couldn't change the password. Try again.";
    if (!["same_password", "weak_password"].includes(error.code ?? "")) {
      console.error("[admin] password change failed:", error.code, error.message);
    }
    return { status: "error", message };
  }
  return { status: "success", message: "Password changed. Use it the next time you sign in." };
}
