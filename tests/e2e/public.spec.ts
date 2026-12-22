import { devices, expect, test } from "./fixtures";

test.describe("home page", () => {
  test("shows who Nirmal is and the two primary actions", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Nirmal\s*Khadka/);
    await expect(page.getByText(/Full-stack developer & QA engineer/).first()).toBeVisible();

    const email = page.getByRole("link", { name: /^Email me/ }).first();
    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute("href", /^mailto:/);

    const cv = page.getByRole("link", { name: /Download CV/ }).first();
    await expect(cv).toBeVisible();
    await expect(cv).toHaveAttribute("href", /\.pdf$/);
  });

  test("CV PDF is served", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.getByRole("link", { name: /Download CV/ }).first().getAttribute("href");
    expect(href).toBeTruthy();
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
  });

  test("every project link uses https", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#work a[href], #super-krishak a[href]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
    const external = hrefs.filter((h) => !h.startsWith("#") && !h.startsWith("/") && !h.startsWith("mailto:"));
    expect(external.length).toBeGreaterThan(0);
    for (const href of external) expect(href, href).toMatch(/^https:\/\//);
  });

  test("robots.txt keeps crawlers out of /admin", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/Disallow: \/admin/);
    expect(body).toMatch(/Disallow: \/api\//);
  });
});

test.describe("on a phone", () => {
  // iPhone 13 viewport, touch and user agent, kept on Chromium.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...iPhone } = devices["iPhone 13"];
  test.use(iPhone);

  test("hero renders without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /^Email me/ }).first()).toBeInViewport();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
