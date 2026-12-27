import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const output = fileURLToPath(new URL('../../docs/demo/', import.meta.url));
const base = process.env.DEMO_URL || 'http://127.0.0.1:3000';
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: output, size: { width: 1280, height: 720 } } });
const page = await context.newPage();
const video = page.video();
async function caption(text, duration = 5000) {
  await page.evaluate((text) => {
    document.getElementById('demo-caption')?.remove();
    const el = document.createElement('div'); el.id = 'demo-caption'; el.textContent = text;
    Object.assign(el.style, { position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: '99999', background: '#173b58', color: 'white', padding: '12px 20px', borderRadius: '8px', font: 'bold 18px Arial', maxWidth: '85%', textAlign: 'center', boxShadow: '0 2px 10px #0004', pointerEvents: 'none' });
    document.body.appendChild(el);
  }, text);
  await page.waitForTimeout(duration);
}
try {
  await page.goto(base, { waitUntil: 'networkidle' });
  await caption('Horizon Academy CMS | Public site powered by Next.js and the Laravel API');
  await page.getByRole('link', { name: 'Browse all courses' }).click();
  await caption('Course catalogue | Search, filter, and open course details');
  await page.goto(`${base}/blog`, { waitUntil: 'networkidle' });
  await caption('Published articles are retrieved from the CMS');
  await page.goto(`${base}/contact`, { waitUntil: 'networkidle' });
  await caption('Contact form | Inquiries are stored by Laravel');
  await page.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Email').fill('admin@academy.test');
  await page.getByLabel('Password').fill(process.env.SEED_PASSWORD || 'Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/admin');
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  await page.getByRole('region', { name: 'Totals' }).waitFor();
  await caption('Admin dashboard | Content and inquiry overview');
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Courses' }).click();
  await page.getByRole('link', { name: 'New course' }).click();
  await page.locator('form[data-hydrated="true"]').waitFor();
  await caption('CMS editor | AI suggestions require review and explicit approval', 4500);
  const title = `Capstone Demo Course ${Date.now()}`;
  await page.getByLabel(/^Title/).fill(title);
  await page.getByLabel(/^Summary/).fill('A practical introduction to building web applications.');
  await page.getByLabel(/^Description/).fill('Explore the course structure through practical web development exercises.');
  await page.getByLabel(/^Status/).selectOption('published');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.waitForURL(/\/admin\/courses\/\d+/);
  await caption('Course published through the Laravel API');
  await page.goto(`${base}/courses`, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: new RegExp(title) }).click();
  await page.getByRole('heading', { level: 1, name: title }).waitFor();
  await caption('The published course is now visible on the public site');
} finally {
  await context.close();
  await video.saveAs(path.join(output, 'horizon-academy-walkthrough.webm'));
  await video.delete();
  await browser.close();
}
