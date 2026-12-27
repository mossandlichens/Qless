import { expect, test } from '@playwright/test';
import { ACCOUNTS, dismissGuides, login } from './helpers';

// The core journey: front desk issues a token → doctor serves → customer books and tracks.
test.describe('Queue flow', () => {
  test.beforeEach(({ page }) => dismissGuides(page));

  test('front desk issues a priority walk-in and gets a ticket', async ({ page }) => {
    await login(page, ACCOUNTS.frontDesk);
    await expect(page).toHaveURL(/\/app\/front-desk/);

    await page.getByRole('button', { name: 'Issue walk-in token' }).click();
    const flyout = page.getByRole('dialog', { name: 'Issue walk-in token' });
    await expect(flyout).toBeVisible();
    await page.getByLabel('Department').click();
    await page.getByLabel('Department').fill('General');
    await page.keyboard.press('Enter');
    await page.getByLabel('Patient name').fill('Playwright Walker');
    await page.getByRole('switch').click();
    await flyout.getByRole('button', { name: 'Issue token' }).click();
    await expect(flyout).toBeHidden();

    const ticket = page.getByRole('dialog', { name: /Token issued/ });
    await expect(ticket.getByText('Token issued')).toBeVisible();
    await expect(ticket.getByText(/^GM-\d{3}$/)).toBeVisible();
    await expect(ticket.getByText('Priority')).toBeVisible();
    await expect(ticket.getByText('Playwright Walker')).toBeVisible();
    await ticket.getByRole('button', { name: 'Done' }).click();
  });

  test('doctor calls, starts and completes the next patient', async ({ page }) => {
    await login(page, ACCOUNTS.doctor);
    await expect(page.getByRole('heading', { name: 'My queue' })).toBeVisible();
    await expect(page.getByText('Room 101').first()).toBeVisible();

    // Finish anyone left over from an earlier run so the flow starts clean.
    const complete = page.getByRole('button', { name: 'Complete' });
    const start = page.getByRole('button', { name: /Start consultation/ });
    if (await start.isVisible().catch(() => false)) await start.click();
    if (await complete.isVisible().catch(() => false)) await complete.click();

    await page.getByRole('button', { name: /Call next patient/ }).click();
    await expect(page.getByText('Waiting for patient to arrive')).toBeVisible();
    await page.getByRole('button', { name: /Start consultation/ }).click();
    await expect(page.getByText('Consultation in progress')).toBeVisible();
    await page.getByRole('button', { name: 'Complete' }).click();
    await expect(page.getByText('Ready for the next patient?')).toBeVisible();
  });

  test('customer books a token, tracks it live and cancels it', async ({ page }) => {
    await login(page, ACCOUNTS.customer);
    await expect(page).toHaveURL(/\/app\/book/);

    await page.getByRole('button', { name: 'Get token' }).first().click();
    const confirm = page.getByRole('dialog');
    await expect(confirm.getByText('Confirm your token')).toBeVisible();
    await confirm.getByRole('button', { name: 'Book token' }).click();

    await expect(page).toHaveURL(/\/app\/my-tokens\/.+/);
    await expect(page.getByText('Your position')).toBeVisible();
    await expect(page.getByText('Estimated wait')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel token' }).click();
    await page.getByRole('tooltip').getByRole('button', { name: 'Cancel token' }).click();
    await expect(page.getByText('Cancelled').first()).toBeVisible();
  });

  test('public waiting-room display needs no sign-in', async ({ page, request }) => {
    const { organizations } = await (await request.get('/api/organizations')).json();
    const hospital = organizations.find((o) => o.industry === 'HEALTHCARE');
    await page.goto(`/display/${hospital.id}`);
    await expect(page.getByRole('heading', { name: hospital.name })).toBeVisible();
    await expect(page.getByText('NOW SERVING').first()).toBeVisible();
  });
});
