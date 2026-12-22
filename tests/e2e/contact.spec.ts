import { expect, test } from "./fixtures";
import { randomIp } from "./helpers";

test.describe("contact form", () => {
  test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

  test("shows errors for an empty submit", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.locator("#contact form");
    // Submit straight away: validation must run before the bot time trap,
    // so an instant empty submit shows errors, never a fake "Message sent".
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(form.getByText("Check the highlighted fields.")).toBeVisible();
    await expect(form.getByText("Enter your name.")).toBeVisible();
    await expect(form.getByText(/Enter an email address/)).toBeVisible();
    await expect(form.getByText(/at least 10 characters/)).toBeVisible();
    await expect(form.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel("Your name")).toBeFocused();
    await expect(page.getByText("Message sent")).toHaveCount(0);
  });

  test("a valid message sent too fast asks for a second click instead of vanishing", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.locator("#contact form");
    await form.getByLabel("Your name").fill("Quick Recruiter");
    await form.getByLabel("Work email").fill("quick@example.com");
    await form.getByLabel("Message").fill("E2E-fast this is never resubmitted, so nothing is saved");
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(form.getByText(/That was quick/)).toBeVisible();
    await expect(page.getByText("Message sent")).toHaveCount(0);
    await expect(form.getByLabel("Message")).toHaveValue(/E2E-fast/);
  });

  test("rejects an invalid email but keeps what was typed", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.locator("#contact form");
    await form.getByLabel("Your name").fill("Test Recruiter");
    await form.getByLabel("Work email").fill("not-an-email");
    await form.getByLabel("Message").fill("E2E-invalid this should never be saved");
    await page.waitForTimeout(2700);
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByText(/Enter an email address/)).toBeVisible();
    await expect(form.getByLabel("Your name")).toHaveValue("Test Recruiter");
  });
});
