import { expect, test } from '@playwright/test';

// Safe to run against production after every deploy: read-only, no demo data needed.
test.describe('Production smoke @smoke', () => {
  test('API is healthy', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  test('app shell loads and routes unknown paths to sign-in', async ({ page }) => {
    await page.goto('/app/overview');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });

  test('sign-in page works on a phone @mobile', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel('Email')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
