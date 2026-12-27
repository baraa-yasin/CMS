import { defineConfig } from '@playwright/test';

// By default the e2e flow runs against tests/mock-api.mjs (no PHP needed).
// To run it against the real Laravel app: start `php artisan serve`, then E2E_REAL_API=1 npm run test:e2e
const useMock = !process.env.E2E_REAL_API;
const isolated = process.env.E2E_ISOLATED === '1';
const webPort = isolated ? 3100 : 3000;
const apiPort = isolated ? 8100 : 8000;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: { baseURL: `http://127.0.0.1:${webPort}`, trace: 'retain-on-failure' },
  webServer: [
    ...(useMock ? [{ command: 'node tests/mock-api.mjs', url: `http://127.0.0.1:${apiPort}/api/v1/site`, reuseExistingServer: !isolated, env: { MOCK_API_PORT: String(apiPort) } }] : []),
    {
      command: isolated ? 'npm run dev -- --hostname 127.0.0.1 --port 3100' : 'npm run build && npm run start',
      url: `http://127.0.0.1:${webPort}`,
      timeout: 180_000,
      reuseExistingServer: !isolated,
      env: { LARAVEL_API_URL: `http://127.0.0.1:${apiPort}/api/v1`, COOKIE_SECURE: 'false', ...(isolated ? { NEXT_DIST_DIR: '.next-e2e' } : {}) },
    },
  ],
});
