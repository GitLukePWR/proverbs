import { defineConfig, devices } from '@playwright/test';

/*
 * End-to-end tests run against the production build served by `vite preview`.
 * Chromium only. Locally, point PW_CHROMIUM_PATH at an installed Chromium
 * (e.g. /opt/pw-browsers/chromium); in CI it is unset and Playwright uses the
 * browser installed by `npx playwright install --with-deps chromium`.
 */
const PORT = Number(process.env.E2E_PORT ?? 4201);
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { executablePath } },
    },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
