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
