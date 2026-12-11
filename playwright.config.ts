import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
const MOCK_PORT = 9101;

// E2E memakai build produksi + mesin cobalt tiruan (scripts/mock-cobalt.mjs).
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "en-US",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      command: "node scripts/mock-cobalt.mjs",
      port: MOCK_PORT,
      env: { MOCK_COBALT_PORT: String(MOCK_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm build && pnpm start --port ${PORT}`,
      port: PORT,
      timeout: 240_000,
      env: {
        COBALT_API_URLS: `http://localhost:${MOCK_PORT}/`,
        COBALT_API_KEY: "e2e-key",
        COBALT_ALWAYS_PROXY: "1",
        RATE_LIMIT_MAX: "500",
        NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
