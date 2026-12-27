import { test } from '@playwright/test';
import { PASSWORD, waitForPage } from './helpers';

// Captures the README screenshots from the Salon demo (Luxe & Co. Hair Studio).
// Run with: npm run screenshots   (needs the app running with demo data)
const OUT = '../docs/screenshots';
const SALON = {
  admin: 'admin@luxeco.test',
  frontDesk: 'frontdesk@luxeco.test',
  stylist: 'stylist@luxeco.test',
  customer: 'ava.collins@mail.test',
};

async function signIn(page, email) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/app\//);
  await waitForPage(page);
}

const shot = (page, name, fullPage = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage });

test('desktop', async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/login');
  await page.getByRole('heading', { name: 'Sign in' }).waitFor();
  await shot(page, 'desktop-login');

  await signIn(page, SALON.admin);
  // Taller window rather than a full-page capture, so the sticky sidebar stays full height.
  await page.setViewportSize({ width: 1440, height: 1120 });
  await page.waitForTimeout(500);
  await shot(page, 'desktop-admin-dashboard');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/app/staff');
  await waitForPage(page);
  await shot(page, 'desktop-admin-staff');

  await page.context().clearCookies();
  await signIn(page, SALON.frontDesk);
  await shot(page, 'desktop-frontdesk');
  await page.getByRole('button', { name: 'Issue walk-in token' }).click();
  await page.getByRole('dialog', { name: 'Issue walk-in token' }).waitFor();
  await page.waitForTimeout(500);
  await shot(page, 'desktop-frontdesk-flyout');

  await page.context().clearCookies();
  await signIn(page, SALON.stylist);
  // Show a client being served: call the next one unless one is already with the stylist.
  const call = page.getByRole('button', { name: /Call next client/ });
  if ((await call.count()) && (await call.isEnabled())) {
    await call.click();
    await page.waitForTimeout(1500);
  }
  await shot(page, 'desktop-stylist-queue');

  await page.context().clearCookies();
  await signIn(page, SALON.customer);
  await page.getByText('Salon & spa', { exact: true }).first().click();
  await page.waitForTimeout(800);
  await shot(page, 'desktop-customer-book');
  if (!(await page.getByText(/You hold/).count())) {
    await page.getByRole('button', { name: 'Get token' }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Book token' }).click();
  } else {
    await page.goto('/app/my-tokens');
    await page.getByText('Track live').first().click();
  }
  await page.waitForURL(/\/app\/my-tokens\/.+/);
  await waitForPage(page);
  await shot(page, 'desktop-customer-ticket');

  const { organizations } = await (await request.get('/api/organizations?industry=SALON')).json();
  await page.goto(`/display/${organizations[0].id}`);
  await page.getByText('NOW SERVING').first().waitFor();
  await page.waitForTimeout(500);
  await shot(page, 'desktop-display-board');
});

test('mobile', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();

  await page.goto('/login');
  await page.getByRole('heading', { name: 'Sign in' }).waitFor();
  await shot(page, 'mobile-login');

  await signIn(page, SALON.frontDesk);
  await shot(page, 'mobile-frontdesk');
  await page.getByRole('button', { name: 'Issue walk-in token' }).click();
  await page.getByRole('dialog', { name: 'Issue walk-in token' }).waitFor();
  await page.waitForTimeout(500);
  await shot(page, 'mobile-frontdesk-flyout');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: 'Issue walk-in token' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('menuitem', { name: 'Queues' }).waitFor();
  await page.waitForTimeout(400);
  await shot(page, 'mobile-menu');

  await context.clearCookies();
  await signIn(page, SALON.stylist);
  await shot(page, 'mobile-stylist-queue');

  await context.clearCookies();
  await signIn(page, SALON.admin);
  await shot(page, 'mobile-admin-dashboard');

  await context.clearCookies();
  await signIn(page, SALON.customer);
  await page.goto('/app/my-tokens');
  await waitForPage(page);
  const track = page.getByText('Track live').first();
  if (await track.count()) {
    await track.click();
    await page.waitForURL(/\/app\/my-tokens\/.+/);
    await waitForPage(page);
  }
  await shot(page, 'mobile-customer-ticket');
  await context.close();
});

test('design system', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(process.env.DS_PREVIEW_URL);
  await page.waitForFunction(() => [...document.querySelectorAll('iframe')].every((f) => f.contentDocument?.body?.innerText.trim()));
  await page.waitForTimeout(1500);
  await shot(page, 'design-system', true);
});
