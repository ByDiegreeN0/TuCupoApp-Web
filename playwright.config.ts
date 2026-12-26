import { defineConfig } from '@playwright/test';

const PORT = 4173;

/** Goes through the built app, with simulated data, in the Chrome that is already installed. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'chrome',
    locale: 'es-CO',
    // Far from Bogotá on purpose: the times must not change.
    timezoneId: 'Asia/Tokyo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 740 }, hasTouch: true } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    env: { VITE_DATA_SOURCE: 'mock' },
    port: PORT,
    reuseExistingServer: true,
  },
});
