import { expect, test } from '@playwright/test';
import { ACCOUNTS, PASSWORD, login } from './helpers';

test.describe('Sign-in and access control', () => {
  test('login page is clean, light and shows no demo credentials @smoke', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText(PASSWORD)).toHaveCount(0);
    await expect(page.getByText(/demo accounts/i)).toHaveCount(0);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(244, 246, 251)');
  });

  test('Try the demo signs in with one click and sign out returns to sign-in', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Front desk' }).click();
    await expect(page).toHaveURL(/\/app\/front-desk/);
    await expect(page.getByRole('heading', { name: 'Front desk' })).toBeVisible();

    await page.getByRole('button', { name: /Chloe Martin/ }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: 'Front desk' })).toBeVisible();
  });

  test('wrong password shows a clear error', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(ACCOUNTS.admin);
    await page.getByLabel('Password').fill('not-the-password1');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Invalid email or password')).toBeVisible();
  });

  test('admin lands on a simple dashboard with management menu', async ({ page }) => {
    await login(page, ACCOUNTS.admin);
    await expect(page).toHaveURL(/\/app\/overview/);
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening), Olivia/ })).toBeVisible();
    await expect(page.getByText('Waiting now')).toBeVisible();
    for (const item of ['Dashboard', 'Front desk', 'Queues', 'Find a token', 'Departments', 'Staff', 'Settings']) {
      await expect(page.getByRole('menuitem', { name: item })).toBeVisible();
    }
  });

  test('each role sees only its own menu', async ({ page }) => {
    await login(page, ACCOUNTS.doctor);
    await expect(page).toHaveURL(/\/app\/my-queue/);
    await expect(page.getByRole('menuitem')).toHaveCount(1);

    await page.context().clearCookies();
    await login(page, ACCOUNTS.customer);
    await expect(page).toHaveURL(/\/app\/book/);
    await expect(page.getByRole('menuitem', { name: 'Book a token' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Staff' })).toHaveCount(0);
  });

  test('customers are blocked from admin pages', async ({ page }) => {
    await login(page, ACCOUNTS.customer);
    await page.goto('/app/staff');
    await expect(page.getByText("You don't have access to this page")).toBeVisible();
  });
});
