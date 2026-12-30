import { expect, test } from '@playwright/test';
import { ACCOUNTS, PASSWORD, dismissGuides, waitForPage } from './helpers';

// Checks axe can't do on its own: keyboard-only use, reflow at 400% zoom, and text spacing.

async function tabUntil(page, predicate, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(predicate)) return;
  }
  throw new Error(`Focus never reached the target after ${max} tabs`);
}

const focusedName = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return (el?.getAttribute('aria-label') || el?.textContent || el?.id || '').trim();
  });

test.describe('Keyboard only', () => {
  test.beforeEach(({ page }) => dismissGuides(page));

  test('sign in and issue a walk-in token without a mouse', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('heading', { name: 'Sign in' }).waitFor();

    // 2.4.1: the first Tab lands on the skip link, which moves focus into the page.
    await page.keyboard.press('Tab');
    expect(await focusedName(page)).toBe('Skip to main content');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();

    await tabUntil(page, () => document.activeElement?.dataset.field === 'email');
    await page.keyboard.type(ACCOUNTS.frontDesk);
    await page.keyboard.press('Tab');
    await page.keyboard.type(PASSWORD);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/app\/front-desk/);
    await waitForPage(page);

    await page.keyboard.press('Tab');
    expect(await focusedName(page)).toBe('Skip to main content');
    await page.keyboard.press('Enter');

    // The walk-in form opens in a flyout from the page header.
    await tabUntil(page, () => document.activeElement?.textContent?.trim() === 'Issue walk-in token');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Issue walk-in token' })).toBeVisible();
    await tabUntil(page, () => document.activeElement?.getAttribute('role') === 'combobox');
    // The service select opens with Enter; typing jumps to the matching option.
    await page.keyboard.press('Enter');
    await page.getByRole('option', { name: 'Pediatrics' }).waitFor();
    await page.keyboard.type('Pediatrics');
    await page.keyboard.press('Enter');
    await tabUntil(page, () => document.activeElement?.dataset.field === 'customerName');
    await page.keyboard.type('Keyboard Visitor');
    await tabUntil(page, () => document.activeElement?.textContent?.trim() === 'Issue token');
    await page.keyboard.press('Enter');

    // The ticket dialog opens with focus inside it, and Escape closes it.
    const dialog = page.getByRole('dialog', { name: /Token issued/ });
    await expect(dialog.getByText('Keyboard Visitor')).toBeVisible();
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
    // Let the opening animation finish before closing (slower machines in CI).
    await page.waitForTimeout(300);
    // Retry Escape if it lands before the modal is listening (seen on slow CI runners).
    await expect(async () => {
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden({ timeout: 1000 });
    }).toPass({ timeout: 10000 });
  });

  test('every interactive element shows a visible focus ring', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('heading', { name: 'Sign in' }).waitFor();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => {
        const el = document.activeElement;
        const cs = getComputedStyle(el);
        // TaskFlow's focus: a ring-coloured border with a 3px ring (a box shadow) around it.
        return { shadow: cs.boxShadow, outline: cs.outlineStyle, tag: el.tagName, name: el.textContent.trim() || el.getAttribute('aria-label') };
      });
      expect(ring.shadow !== 'none' || ring.outline !== 'none', `focus ring on ${ring.tag} ${ring.name}`).toBe(true);
    }
  });
});

// 1.4.10: 1280px at 400% zoom = a 320px wide viewport. Content must not scroll sideways
// (data tables may scroll inside their own container).
test.describe('Reflow at 400% zoom (320px)', () => {
  test.use({ viewport: { width: 320, height: 256 } });
  test.beforeEach(({ page }) => dismissGuides(page));

  const fitsWidth = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  test('sign-in page', async ({ page }) => {
    await page.goto('/login');
    expect(await fitsWidth(page)).toBe(true);
  });

  for (const [role, path] of [
    ['admin', '/app/overview'],
    ['frontDesk', '/app/front-desk'],
    ['doctor', '/app/my-queue'],
    ['customer', '/app/book'],
  ]) {
    test(`${role} ${path}`, async ({ page }) => {
      await page.goto('/login');
      await page.getByLabel('Email').fill(ACCOUNTS[role]);
      await page.getByLabel('Password').fill(PASSWORD);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL(new RegExp(path));
      await waitForPage(page);
      expect(await fitsWidth(page)).toBe(true);
    });
  }
});

// 1.4.12: with WCAG's text-spacing overrides applied, no text may be cut off.
test.describe('Text spacing (WCAG 1.4.12)', () => {
  test.beforeEach(({ page }) => dismissGuides(page));

  const SPACING = `
    * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
    p { margin-bottom: 2em !important; }`;

  const clipped = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('button, [data-slot="badge"], nav a, label, h1, h2, h3, h4, h5, [data-slot="card-title"]')]
        .filter((el) => el.offsetParent !== null && el.textContent.trim())
        .filter((el) => el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)
        .filter((el) => ['hidden', 'clip'].includes(getComputedStyle(el).overflowX) || ['hidden', 'clip'].includes(getComputedStyle(el).overflowY))
        .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}: "${el.textContent.trim().slice(0, 40)}"`),
    );

  for (const [role, path] of [
    [null, '/login'],
    ['admin', '/app/overview'],
    ['frontDesk', '/app/front-desk'],
    ['doctor', '/app/my-queue'],
  ]) {
    test(path, async ({ page }) => {
      if (role) {
        await page.goto('/login');
        await page.getByLabel('Email').fill(ACCOUNTS[role]);
        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page).toHaveURL(new RegExp(path));
      } else {
        await page.goto(path);
      }
      await waitForPage(page);
      await page.addStyleTag({ content: SPACING });
      await page.waitForTimeout(200);
      expect(await clipped(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    });
  }
});
