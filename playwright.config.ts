import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3199",
    channel: "chrome",
    headless: true,
  },
  webServer: {
    command: "npx.cmd next start -p 3199 -H 127.0.0.1",
    url: "http://127.0.0.1:3199/",
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
