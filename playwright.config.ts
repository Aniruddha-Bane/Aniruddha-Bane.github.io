import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4329', channel: 'chrome', launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist'] } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: { command: 'npm run preview -- --port 4329', url: 'http://localhost:4329', reuseExistingServer: true },
})
