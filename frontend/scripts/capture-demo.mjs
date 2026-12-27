import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const output = fileURLToPath(new URL('../../docs/screenshots/', import.meta.url));
const base = process.env.DEMO_URL || 'http://127.0.0.1:3000';
const hideDevTools = (page) => page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const width of [360, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const response = await page.goto(base, { waitUntil: 'networkidle' });
    await hideDevTools(page);
    await page.screenshot({ path: path.join(output, `home-${width}.png`), fullPage: true });
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.textContent?.trim().slice(0, 60) }));
    results.push({ width, status: response?.status(), ...dimensions, horizontalOverflow: dimensions.content > dimensions.viewport, firstTab: focus });
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/courses`, { waitUntil: 'networkidle' });
  await hideDevTools(page);
  await page.screenshot({ path: path.join(output, 'courses-1280.png'), fullPage: true });
  await page.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Email').fill('admin@academy.test');
  await page.getByLabel('Password').fill(process.env.SEED_PASSWORD || 'Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/admin');
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  await page.getByRole('region', { name: 'Totals' }).waitFor();
  await hideDevTools(page);
  await page.screenshot({ path: path.join(output, 'dashboard-1280.png'), fullPage: true });
  await page.close();
  await writeFile(path.join(output, 'responsive-check.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally { await browser.close(); }
