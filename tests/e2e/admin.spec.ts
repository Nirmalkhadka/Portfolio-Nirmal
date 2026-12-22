import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { hasAdmin, hasSupabase, randomIp, signIn, signInAsAdmin } from "./helpers";

test.describe("admin access", () => {
  test("unauthenticated visitors are sent to the login page", async ({ page }) => {
    for (const path of ["/admin", "/admin/analytics", "/admin/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
    await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  });

  test("admin pages are not indexable", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("a wrong password shows a clear error", async ({ page }) => {
    test.skip(!hasSupabase, "Supabase is not configured");
    const email = process.env.E2E_ADMIN_EMAIL || "nobody@example.com";
    await signIn(page, email, "definitely-not-the-password");
    await expect(page.locator("#login-error")).toHaveText("Email or password is incorrect.");
    await expect(page).toHaveURL(/\/admin\/login$/);
    // The email survives the failed attempt, so a retry only needs the password.
    await expect(page.getByLabel("Email")).toHaveValue(email);
    await expect(page.getByLabel("Password")).toHaveValue("");
  });
});

/** Deletes every message matching the marker through the admin UI. */
async function deleteMessagesMatching(page: Page, marker: string) {
  for (let i = 0; i < 5; i++) {
    await page.goto(`/admin?status=all&q=${encodeURIComponent(marker)}`);
    const row = page.getByRole("link", { name: new RegExp(marker) }).first();
    if (!(await row.isVisible())) return;
    await row.click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Delete permanently" }).click();
    await expect(page.getByText("Message deleted.")).toBeVisible();
  }
}

test.describe("contact message to admin inbox", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!hasAdmin, "Supabase or E2E admin credentials are not configured");
  test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

  const marker = `E2E-${Date.now()}`;
  const message = `${marker} Hello from the end-to-end tests. We have a QA role open.`;

  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage();
    try {
      await signInAsAdmin(page);
      await deleteMessagesMatching(page, marker);
    } finally {
      await page.close();
    }
  });

  test("a recruiter sends a message", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.locator("#contact form");
    await form.getByLabel("Your name").fill("Erin Tester");
    const started = Date.now();
    await form.getByLabel("Work email").fill("erin.tester@example.com");
    await form.getByLabel(/Company/).fill("E2E Labs");
    await form.getByLabel("Type of role").selectOption("contract");
    await form.getByLabel("Message").fill(message);
    // The form treats submits within 2.5 s of the first focus as bots.
    await page.waitForTimeout(Math.max(0, 2700 - (Date.now() - started)));
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Message sent")).toBeVisible();
    await expect(page.getByText(/Thanks, Erin\. Your message is in/)).toBeVisible();
  });

  test("the admin reads, replies to and deletes it", async ({ page }) => {
    await signInAsAdmin(page);

    // New messages are the default view.
    const row = page.getByRole("link", { name: new RegExp(marker) });
    await expect(row).toBeVisible();
    await expect(row).toContainText("Erin Tester");
    await expect(row).toContainText("E2E Labs");
    await expect(row).toContainText("Contract");
    await expect(row).toContainText("(unread)");

    // Search finds it too.
    await page.getByLabel("Search messages").fill(marker);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText(/^1 result for/)).toBeVisible();

    // Opening it marks it read.
    await page.getByRole("link", { name: new RegExp(marker) }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Erin Tester" })).toBeVisible();
    await expect(page.locator("article").getByText(message)).toBeVisible();
    await expect(page.locator("article").getByText("Read", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Reply by email" })).toHaveAttribute(
      "href",
      /^mailto:erin\.tester@example\.com\?subject=Re%3A%20your%20message%20on%20nirmalkhadka1\.com\.np/,
    );
    await expect(page.getByText(/NPT/)).toBeVisible();

    await page.goto(`/admin?status=read&q=${marker}`);
    await expect(page.getByRole("link", { name: new RegExp(marker) })).toBeVisible();
    await page.getByRole("link", { name: new RegExp(marker) }).click();

    // Mark replied.
    await page.getByRole("button", { name: "Mark replied" }).click();
    await expect(page.locator("article").getByText("Replied", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark replied" })).toHaveCount(0);

    // Delete needs a confirmation step.
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByText("Delete this message? This can't be undone.")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Delete permanently" }).click();

    await expect(page).toHaveURL(/\/admin\?notice=deleted$/);
    await expect(page.getByText("Message deleted.")).toBeVisible();
    await page.goto(`/admin?status=all&q=${marker}`);
    await expect(page.getByText("No messages match that search.")).toBeVisible();
  });
});

test.describe("admin pages", () => {
  test.skip(!hasAdmin, "Supabase or E2E admin credentials are not configured");

  test("analytics renders for both ranges", async ({ page }) => {
    await signInAsAdmin(page);
    await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Analytics" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Analytics" })).toBeVisible();
    for (const label of ["Page views", "Unique sessions", "CV downloads", "Contact clicks"]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Page views per day" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Project clicks" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Top referrers" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Devices" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Page views per day" }).getByRole("listitem")).toHaveCount(30);

    await page.getByRole("link", { name: "Last 7 days" }).click();
    await expect(page).toHaveURL(/range=7/);
    await expect(page.getByRole("list", { name: "Page views per day" }).getByRole("listitem")).toHaveCount(7);
  });

  test("settings validates a new password without changing it", async ({ page }) => {
    await signInAsAdmin(page);
    await page.goto("/admin/settings");
    await expect(page.getByText(process.env.E2E_ADMIN_EMAIL!)).toBeVisible();

    await page.getByLabel("New password", { exact: true }).fill("short");
    await page.getByLabel("Confirm new password").fill("short");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.locator("#password-result")).toHaveText("Use at least 12 characters.");

    await page.getByLabel("New password", { exact: true }).fill("a-long-enough-password-1");
    await page.getByLabel("Confirm new password").fill("a-different-password-22");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.locator("#password-result")).toHaveText("The two passwords don't match.");
  });

  test("sign out ends the session", async ({ page }) => {
    await signInAsAdmin(page);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
