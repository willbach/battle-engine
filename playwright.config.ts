import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/browser",
  timeout: 60000,
  workers: 1,
  expect: { timeout: 15000 },
  use: {
    browserName:
      (process.env.BATTLE_BROWSER as "chromium" | "firefox" | "webkit") ??
      "chromium",
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 1440, height: 1000 },
    headless: true,
    // Use Chromium's current headless mode. The old shell can report frames while drawing no WebGPU scene.
    channel:
      !process.env.BATTLE_BROWSER || process.env.BATTLE_BROWSER === "chromium"
        ? (process.env.BATTLE_CHANNEL || "chromium")
        : undefined,
    launchOptions: {
      args:
        process.env.BATTLE_BROWSER && process.env.BATTLE_BROWSER !== "chromium"
          ? []
          : ["--enable-unsafe-webgpu"],
    },
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: true,
  },
});
