import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pagesToAudit = ['/', '/auth/sign-in', '/app', '/app/status', '/app/settings'];

for (const path of pagesToAudit) {
  test(`a11y audit: ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `A11y violations found on ${path}`).toEqual([]);
  });
}
