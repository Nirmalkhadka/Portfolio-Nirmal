import { test as base } from "@playwright/test";

/**
 * Every test page gets /api/track stubbed, so test runs never land in the
 * live analytics table.
 */
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route("**/api/track", (route) => route.fulfill({ status: 204 }));
    await provide(context);
  },
});

export { expect, devices } from "@playwright/test";
