import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      DEMO_USER_EMAIL: process.env.DEMO_USER_EMAIL ?? 'e2e@aurix.dev',
      NEXT_PUBLIC_APP_URL: 'http://127.0.0.1:3000',
      STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? 'sk_test_e2e',
      STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_e2e',
      STRIPE_PRICE_ID_GROWTH: process.env.STRIPE_PRICE_ID_GROWTH ?? 'price_growth_e2e',
      STRIPE_PRICE_ID_SCALE: process.env.STRIPE_PRICE_ID_SCALE ?? 'price_scale_e2e',
      BILLING_RETRY_TOKEN: process.env.BILLING_RETRY_TOKEN ?? 'retry-token-e2e',
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
