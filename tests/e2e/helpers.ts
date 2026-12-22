import { expect, type Page } from "@playwright/test";

export const hasSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
export const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "";
export const adminPassword = process.env.E2E_ADMIN_PASSWORD ?? "";
export const hasAdmin = hasSupabase && Boolean(adminEmail && adminPassword);

/** A random documentation-range IP, so the DB rate limit never trips across runs. */
export function randomIp(): string {
  const n = () => Math.floor(Math.random() * 254) + 1;
  return `198.51.${n()}.${n()}`;
}

export async function signIn(page: Page, email = adminEmail, password = adminPassword) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function signInAsAdmin(page: Page) {
  await signIn(page);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();
}
