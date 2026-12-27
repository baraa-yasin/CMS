import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = process.env.DEMO_URL || 'http://127.0.0.1:3101';
const results = [];
const browser = await chromium.launch();
try {
  for (const width of [360, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const route of ['/', '/courses', '/blog', '/about', '/contact', '/privacy', '/terms']) {
      const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, `${width} ${route} response`);
      assert.equal(await page.locator('h1').count(), 1, `${width} ${route} heading`);
      const size = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
      assert.ok(size.content <= size.viewport, `${width} ${route} horizontal overflow`);
      results.push({ check: 'page layout', width, route, status: 'passed' });
    }
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Skip to main content');
    await page.keyboard.press('Enter');
    assert.ok(page.url().endsWith('#main'));
    results.push({ check: 'keyboard skip link', width, status: 'passed' });
    if (width === 360) {
      const menu = page.getByRole('button', { name: 'Menu', exact: true });
      await menu.click();
      assert.equal(await page.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded'), 'true');
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Courses' }).click();
      await page.waitForURL('**/courses');
      assert.equal(await page.getByRole('button', { name: 'Menu', exact: true }).getAttribute('aria-expanded'), 'false');
      results.push({ check: 'mobile menu navigation', width, status: 'passed' });
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/courses`, { waitUntil: 'networkidle' });
  await page.getByLabel('Search', { exact: true }).fill('Python');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await page.waitForURL('**/courses?q=Python**');
  await page.getByRole('link', { name: /Python for Beginners/ }).first().waitFor();
  results.push({ check: 'course search', status: 'passed' });
  await page.goto(`${base}/contact`, { waitUntil: 'networkidle' });
  await page.route('**/api/contact', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'Unavailable' }) }));
  await page.getByLabel('Full name').fill('Demo Visitor');
  await page.getByLabel('Email').fill('visitor@example.test');
  await page.getByLabel('Message').fill('Please share the next course start date.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByRole('status').getByText(/could not send/i).waitFor();
  assert.equal(await page.getByLabel('Full name').inputValue(), 'Demo Visitor');
  results.push({ check: 'contact service unavailable preserves input', status: 'passed' });
  await page.close();
  const destination = fileURLToPath(new URL('../../docs/qa-results.json', import.meta.url));
  await writeFile(destination, JSON.stringify(results, null, 2));
  console.log(`${results.length} UX checks passed`);
} finally { await browser.close(); }
