import { defineConfig, devices } from '@playwright/test'

const preview = process.env.NAHRA_PREVIEW_URL || 'http://localhost:4173';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: preview },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173',
    url: preview,
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
  ],
})
