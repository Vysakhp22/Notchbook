import { defineConfig, devices } from "@playwright/test";

// Playwright sets FORCE_COLOR for workers. Normalize NO_COLOR before they start.
if (process.env.NO_COLOR !== undefined) {
  delete process.env.NO_COLOR;
  process.env.FORCE_COLOR ??= "0";
}

const port = 4173;
const url = `http://127.0.0.1:${port}`;
const authPath = "playwright/.auth/user-a.json";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "dot" : "list",
  use: {
    baseURL: url,
    trace: "off",
    screenshot: "off",
    video: "off",
    ...devices["Desktop Chrome"],
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  projects: [
    { name: "public", testIgnore: "**/dev/**", fullyParallel: true },
    { name: "dev-setup", testMatch: "**/dev/*.setup.ts" },
    {
      name: "dev",
      testMatch: "**/dev/*.spec.ts",
      dependencies: ["dev-setup"],
      use: { storageState: authPath },
    },
  ],
  webServer: {
    command: `npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url,
    timeout: 30_000,
  },
});
