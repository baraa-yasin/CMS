import { expect, test } from '@playwright/test';

const ADMIN = { email: 'admin@academy.test', password: process.env.SEED_PASSWORD ?? 'Password123!' };

test('login -> create -> AI-assist with approval -> publish -> view on the public site', async ({ page }) => {
  const title = `E2E Course ${Date.now()}`;

  // 1. Login
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // 2. Create a draft course
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Courses' }).click();
  await page.getByRole('link', { name: 'New course' }).click();
  await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
  await page.getByLabel(/^Title/).fill(title);
  await expect(page.getByText(`${title.length} / 200`, { exact: true })).toBeVisible();

  // 3. AI suggestion: generated, edited, then explicitly approved
  await page.getByRole('radio', { name: /Draft description/ }).check();
  await page.getByRole('button', { name: 'Generate suggestion' }).click();
  await expect(page.getByLabel(/^Suggestion/)).not.toBeEmpty();
  await expect(page.getByLabel(/^Description/)).toHaveValue(''); // nothing inserted before approval
  await page.getByRole('button', { name: 'Approve and insert' }).click();
  await expect(page.getByLabel(/^Description/)).not.toHaveValue('');

  // 4. Publish via the status field and save
  await page.getByLabel(/^Status/).selectOption('published');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page).toHaveURL(/\/admin\/courses\/\d+/);

  // 5. Visible on the public website
  await page.goto('/courses');
  await page.getByRole('link', { name: new RegExp(title) }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
});

test('a draft course is not reachable publicly', async ({ page }) => {
  const res = await page.goto('/courses/hidden-draft-course');
  expect(res.status()).toBe(404);
});

test('contact form shows validation feedback and success', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert').first()).toBeVisible();
  await page.getByLabel(/Full name/).fill('Lina Haddad');
  await page.getByLabel(/^Email/).fill('lina@example.test');
  await page.getByLabel(/^Message/).fill('When does the next cohort start?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toContainText(/thank you/i);
});
