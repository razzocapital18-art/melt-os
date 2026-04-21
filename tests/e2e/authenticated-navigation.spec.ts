import { expect, test } from '@playwright/test';

const pages = [
  { path: '/app', heading: /Recommendation intelligence workspace overview/i },
  { path: '/app/prompts', heading: /Prompt Intelligence/i },
  { path: '/app/competitors', heading: /Competitor Intelligence/i },
  { path: '/app/opportunities', heading: /Opportunities/i },
  { path: '/app/reports', heading: /Reports/i },
  { path: '/app/settings', heading: /Settings/i },
  { path: '/app/status', heading: /Production Readiness/i },
];

for (const route of pages) {
  test(`authenticated module page renders: ${route.path}`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.getByText(route.heading)).toBeVisible();
  });
}
