import { defineConfig, devices } from '@playwright/test'

const port = 4174

/** Browser tests run against a production build, in the Chrome installed on this computer. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 8,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  reporter: 'line',
  use: { baseURL: `http://localhost:${port}`, channel: 'chrome' },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: `npx vite build --outDir node_modules/.e2e && npx vite preview --outDir node_modules/.e2e --port ${port} --strictPort`,
    port,
    // Events go to an address that does not exist, and the tests read them on the way out.
    env: { VITE_POSTHOG_KEY: 'phc_test', VITE_POSTHOG_HOST: 'https://events.invalid', VITE_SITE_URL: '' },
  },
})
