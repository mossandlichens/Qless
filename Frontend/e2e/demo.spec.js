import { expect, test } from '@playwright/test';

// The GitHub Pages demo: same app, backend running in the browser (Frontend/demo).
test.describe('In-browser demo', () => {
  test('admin signs in with one click and stays signed in after a reload', async ({ page }) => {
    await page.goto('login');
    await page.getByRole('button', { name: 'Admin' }).click();
    await expect(page).toHaveURL(/\/Qless\/app\/overview/);
    await expect(page.getByText('Waiting now')).toBeVisible();
    await expect(page.getByText('Live updates on')).toBeVisible();

    // The demo saves to IndexedDB shortly after each change; give it a moment, as a person would.
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByText('Waiting now')).toBeVisible();
  });

  test('front desk issues a walk-in and opens the display screen', async ({ page }) => {
    await page.goto('login');
    await page.getByRole('button', { name: 'Front desk' }).click();
    await expect(page).toHaveURL(/\/app\/front-desk/);

    await page.getByRole('button', { name: 'Issue walk-in token' }).click();
    const drawer = page.getByRole('dialog', { name: 'Issue walk-in token' });
    await drawer.getByLabel('Service').click();
    await page.getByRole('option').first().click();
    await drawer.getByPlaceholder('Full name').fill('Morgan Reyes');
    await drawer.getByRole('button', { name: 'Issue token' }).click();
    const ticket = page.getByRole('dialog', { name: /Token issued/ });
    await expect(ticket.getByText('Morgan Reyes')).toBeVisible();
    await ticket.getByRole('button', { name: 'Done' }).click();

    const [display] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Open display screen' }).click()]);
    await expect(display).toHaveURL(/\/Qless\/display\//);
    await expect(display.getByRole('heading', { name: 'Luxe & Co. Hair Studio' })).toBeVisible();
  });

  test('customer books a token and cancels it', async ({ page }) => {
    await page.goto('login');
    await page.getByRole('button', { name: 'Customer' }).click();
    await expect(page).toHaveURL(/\/app\/book/);

    await page.getByRole('button', { name: 'Get token' }).last().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Book token' }).click();
    await expect(page).toHaveURL(/\/app\/my-tokens\/.+/);
    await expect(page.getByText('Your position')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel token' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel token' }).click();
    await expect(page.getByText('Cancelled').first()).toBeVisible();
  });

  test('sign out returns to sign-in, and Reset demo starts fresh', async ({ page }) => {
    await page.goto('login');
    await page.getByRole('button', { name: 'Stylist' }).click();
    await expect(page).toHaveURL(/\/app\/my-queue/);
    await page.getByRole('button', { name: /Marco Bellini/ }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole('button', { name: 'Reset demo' }).click();
    await expect(page.getByRole('button', { name: 'Admin' })).toBeVisible();
  });
});
