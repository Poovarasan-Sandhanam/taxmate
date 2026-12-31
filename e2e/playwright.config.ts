import { defineConfig, devices } from "@playwright/test";

// Different ports from `make dev`, so the tests can run while it is running and
// never test the wrong server.
const API_URL = "http://127.0.0.1:8100";
const WEB_URL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: WEB_URL,
    // Keep a recording of each failed test. Open it with `npx playwright show-trace`.
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Playwright starts these before the tests and stops them afterwards.
  webServer: [
    {
      command: "uv run --locked uvicorn app.main:app --port 8100",
      cwd: "../api",
      url: `${API_URL}/health`,
      reuseExistingServer: false,
    },
    {
      // Test the production build, because that is what users get.
      command: "npm run build && npm start -- --port 3100",
      cwd: "../web",
      url: WEB_URL,
      env: { API_URL },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
