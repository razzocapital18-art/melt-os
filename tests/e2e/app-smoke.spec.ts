import { expect, test } from '@playwright/test';

test('marketing landing has core CTA', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Aurix/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Get started/i })).toBeVisible();
});

test('sign-in page has accessible form controls', async ({ page }) => {
  await page.goto('/auth/sign-in');
  await expect(page.getByRole('heading', { name: /Sign in/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Send sign-in link/i })).toBeVisible();
  await expect(page.getByPlaceholder('you@company.com')).toBeVisible();
});

test('status page shows launch checklist UI', async ({ page }) => {
  await page.goto('/app/status');
  await expect(page.getByRole('heading', { name: /Production Readiness/i })).toBeVisible();
  await expect(page.getByText(/Launch checklist/i)).toBeVisible();
});
