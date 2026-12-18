import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
  },
  webServer: {
    command: "node tests/e2e/serve.mjs",
    url: "http://127.0.0.1:4173/preview/",
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
