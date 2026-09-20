import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // Local runs hit a real remote Neon branch (real network latency per
  // query), unlike CI's local zero-latency Postgres container — too many
  // parallel workers there queue up round trips and start timing out tests
  // that are otherwise fine. Cap it locally; CI keeps its own default.
  workers: process.env.CI ? undefined : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // Locally, reuse a `next dev` server you already have running (fast
  // iteration). In CI, the build already happened as its own workflow step
  // (clearer failure signal than burying a build error inside server
  // startup), so this only needs to start the built app.
  webServer: {
    command: process.env.CI ? "npm run start" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
