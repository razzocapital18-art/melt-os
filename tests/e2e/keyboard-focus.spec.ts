import { expect, test } from '@playwright/test';

test('skip link appears on keyboard tab and moves focus context', async ({ page }) => {
  await page.goto('/app/settings');
  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: /Skip to main content/i });
  await expect(skipLink).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main-content$/);
  await expect(page.locator('#main-content')).toBeVisible();
});

test('sidebar active nav item exposes aria-current', async ({ page }) => {
  await page.goto('/app/status');
  await expect(page.getByRole('link', { name: 'Status' })).toHaveAttribute('aria-current', 'page');
});
