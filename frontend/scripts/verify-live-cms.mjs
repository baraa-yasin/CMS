import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

if (!process.argv.includes('--write-demo')) throw new Error('Pass --write-demo to create a published demonstration course.');
const base = process.env.DEMO_URL || 'http://127.0.0.1:3101';
const title = `Capstone Live QA ${Date.now()}`;
const browser = await chromium.launch();
const page = await browser.newPage();
const results = [];
page.on('response', (response) => {
  if (response.url().includes('/api/admin/courses')) console.log('Course request', response.request().method(), response.status());
});
try {
  await page.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Email').fill('admin@academy.test');
  await page.getByLabel('Password').fill(process.env.SEED_PASSWORD || 'Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('region', { name: 'Totals' }).waitFor();
  results.push('Demo administrator opened the dashboard');
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Courses' }).click();
  await page.getByRole('link', { name: 'New course' }).click();
  await page.locator('form[data-hydrated="true"]').waitFor();
  await page.getByLabel(/^Title/).fill(title);
  await page.getByLabel(/^Summary/).fill('A local demonstration of the course publishing workflow.');
  await page.getByLabel(/^Description/).fill('Practice building a small web application from planning through deployment.');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.waitForURL(/\/admin\/courses\/\d+/);
  await page.getByLabel(/^Status/).selectOption('published');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText(/Saved. This content is live/).waitFor();
  results.push('Course created as a draft and published through Laravel');
  await page.goto(`${base}/courses`, { waitUntil: 'networkidle' });
  await page.getByLabel('Search', { exact: true }).fill(title);
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await page.getByRole('link', { name: new RegExp(title) }).first().click();
  await page.getByRole('heading', { level: 1, name: title, exact: true }).waitFor();
  assert.ok(page.url().includes('/courses/'));
  results.push('Published course found and opened on the public site');
  const output = { title, results, note: 'Uses the local Laravel API and MariaDB. No external AI request was made.' };
  await writeFile(fileURLToPath(new URL('../../docs/live-cms-qa.json', import.meta.url)), JSON.stringify(output, null, 2));
  console.log(JSON.stringify(output, null, 2));
} catch (error) {
  console.error('Current page:', page.url());
  console.error('Visible alerts:', await page.getByRole('alert').allTextContents());
  throw error;
} finally { await browser.close(); }
