import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ACCOUNTS, PASSWORD, dismissGuides, waitForPage } from './helpers';

// axe-core on every page, in both themes, against WCAG 2.0/2.1/2.2 A and AA.
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

async function expectNoViolations(page, name) {
  await waitForPage(page);
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const report = violations.map(
    (v) => `• [${v.impact}] ${v.id}: ${v.help}\n${v.nodes
      .slice(0, 4)
      .map((n) => `    ${n.target.join(' ')}\n      ${n.failureSummary?.split('\n').slice(1, 3).join(' ')}`)
      .join('\n')}`,
  );
  // Soft so one run lists every page with problems, not just the first.
  expect.soft(report, `${name}\n${report.join('\n')}`).toEqual([]);
}

async function signIn(page, email, theme) {
  await page.goto(`/login?theme=${theme}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/app\//);
}

const ROLE_PAGES = {
  admin: ['/app/overview', '/app/front-desk', '/app/queues', '/app/tokens', '/app/services', '/app/staff', '/app/settings', '/app/profile', '/app/notifications'],
  frontDesk: ['/app/front-desk', '/app/queues', '/app/tokens'],
  doctor: ['/app/my-queue', '/app/profile'],
  customer: ['/app/book', '/app/my-tokens', '/app/notifications'],
};

for (const theme of ['light', 'dark']) {
  test.describe(`axe · ${theme} theme`, () => {
    test.beforeEach(({ page }) => dismissGuides(page));

    test('public pages', async ({ page, request }) => {
      await page.goto(`/login?theme=${theme}`);
      await expectNoViolations(page, 'login');
      await page.goto('/register');
      await expectNoViolations(page, 'register');
      const { organizations } = await (await request.get('/api/organizations')).json();
      await page.goto(`/display/${organizations[0].id}`);
      await expectNoViolations(page, 'display');
    });

    for (const [role, paths] of Object.entries(ROLE_PAGES)) {
      test(`${role} pages`, async ({ page }) => {
        await signIn(page, ACCOUNTS[role], theme);
        for (const path of paths) {
          await page.goto(path);
          await expectNoViolations(page, `${role} ${path}`);
        }
      });
    }

    test('customer with a waiting token', async ({ page }) => {
      await signIn(page, 'mason.reed@mail.test', theme);
      await waitForPage(page);
      await page.getByRole('button', { name: 'Get token' }).first().click();
      await page.getByRole('dialog').getByRole('button', { name: 'Book token' }).click();
      await expect(page).toHaveURL(/\/app\/my-tokens\/.+/);
      await expectNoViolations(page, 'customer ticket');
      await page.goto('/app/my-tokens');
      await expectNoViolations(page, 'customer my-tokens with active tokens');
    });

    test('front desk walk-in flyout', async ({ page }) => {
      await signIn(page, ACCOUNTS.frontDesk, theme);
      await waitForPage(page);
      await page.getByRole('button', { name: 'Issue walk-in token' }).click();
      const flyout = page.getByRole('dialog', { name: 'Issue walk-in token' });
      await expect(flyout).toBeVisible();
      await expectNoViolations(page, 'walk-in flyout');
      // Submitting empty shows the errors inside the flyout.
      await flyout.getByRole('button', { name: 'Issue token' }).click();
      await expect(flyout.getByText('Enter a name')).toBeVisible();
      // Check the resting state, not whatever the pointer is hovering.
      await page.mouse.move(0, 0);
      await expectNoViolations(page, 'walk-in flyout with errors');
    });

    test('login form errors are announced', async ({ page }) => {
      await page.goto(`/login?theme=${theme}`);
      await page.getByRole('button', { name: 'Sign in' }).click();
      const email = page.getByLabel('Email');
      await expect(email).toHaveAttribute('aria-invalid', 'true');
      await expect(email).toBeFocused();
      const describedBy = await email.getAttribute('aria-describedby');
      await expect(page.locator(`[id="${describedBy.split(' ').pop()}"]`)).toContainText('Enter your email');
      await expectNoViolations(page, 'login with errors');
    });
  });
}

test('touch targets are at least 44px on phones @mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone layout only');
  await page.goto('/login');
  for (const control of [page.getByRole('button', { name: 'Sign in' }), page.getByLabel('Email'), page.getByLabel('Password')]) {
    const box = await control.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await expectNoViolations(page, 'login on a phone');
});
