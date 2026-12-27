import { expect } from '@playwright/test';

export const PASSWORD = process.env.E2E_PASSWORD ?? 'Qless@2026';

export const ACCOUNTS = {
  admin: 'admin@stmarys.test',
  frontDesk: 'frontdesk@stmarys.test',
  doctor: 'doctor@stmarys.test',
  customer: 'ava.collins@mail.test',
};

export async function login(page, email, password = PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/app\//);
}

// Dismiss first-visit "How it works" guides so they don't shift the layout.
export async function dismissGuides(page) {
  await page.addInitScript(() => {
    for (const id of ['front-desk', 'queues', 'my-queue', 'book']) localStorage.setItem(`qless.howto.${id}`, '1');
  });
}

// Live pages keep a Server-Sent Events stream open, so "networkidle" never happens.
// Wait for the page to finish loading its data instead.
export async function waitForPage(page) {
  await page.locator('#main').waitFor();
  await page.waitForFunction(() => !document.querySelector('.ant-skeleton, .ant-spin-spinning, .ant-table-placeholder .ant-spin'), null, { timeout: 15_000 });
  await page.waitForTimeout(400);
}
