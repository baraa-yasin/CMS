# Horizon Academy CMS

Capstone: a database-driven training-academy website with a mini CMS.
**Next.js (React, JavaScript, Tailwind)** frontend, **Laravel (Sanctum)** REST API, **MySQL/MariaDB**, and an **AI writing assistant** that runs through Laravel with explicit editor approval.

Full documentation (requirements, architecture, ERD, API, AI workflow, tests, security, limitations): [`docs/DOCUMENTATION.md`](docs/DOCUMENTATION.md)

Submission materials include the [PDF documentation](docs/Horizon-Academy-Capstone.pdf),
[presentation guide](docs/DEMO-GUIDE.md), [captioned walkthrough](docs/demo/horizon-academy-walkthrough.webm),
and [responsive screenshots](docs/screenshots/).

An [Arabic speaking script](docs/DEMO-SCRIPT-AR.md) is available for the individual presentation.
Production UX checks are recorded in `docs/qa-results.json`, and the live CMS workflow
is recorded in `docs/live-cms-qa.json`. The scripts in `frontend/scripts/` can reproduce
these checks. `verify-live-cms.mjs --write-demo` creates and publishes a demo course.

## Repository layout

```
backend-overlay/   Laravel code (migrations, models, controllers, policies, AI service, seeders, tests)
setup-backend.sh   Creates ./backend (Laravel 11) and applies the overlay
frontend/          Next.js app: public site + admin dashboard
docs/              Project documentation
```

## Quick start

```bash
# 1. Backend  (PHP 8.2+, Composer, MySQL/MariaDB)
mysql -u root -p -e "CREATE DATABASE academy_cms CHARACTER SET utf8mb4"
./setup-backend.sh
cd backend && php artisan migrate --seed && php artisan serve      # http://localhost:8000

# 2. Frontend  (Node 20+)
cd frontend && cp .env.example .env.local && npm install && npm run dev   # http://localhost:3000
```

Public site: http://localhost:3000. Admin: http://localhost:3000/admin

### Windows / PowerShell local development

For the required MariaDB setup with XAMPP installed, start the database in a separate terminal:

```powershell
./start-mariadb.ps1
```

The default port is 3307. For the database used in this local demonstration, pass
`-DataDirectory C:/Users/Berro0/Documents/Codex/2026-12-24/new-chat/work/mariadb-data`.
Use a persistent data directory of your choice for a fresh installation. Create
`academy_cms` with the MariaDB client, then set `DB_CONNECTION=mysql`,
`DB_HOST=127.0.0.1`, `DB_PORT=3307`, `DB_DATABASE=academy_cms`, and
`DB_COLLATION=utf8mb4_unicode_ci` in `backend/.env`, along with your local database
credentials. Run `php artisan migrate --seed` in `backend/` for a new database.

For a fresh checkout with PHP 8.2+, Composer and Node installed, run
`./setup-backend.ps1` from the project directory. This creates the backend
with Laravel's default SQLite database for local use. It stops if `backend/`
already exists. To use MySQL, follow the database configuration in the
Linux setup above and update `backend/.env` before migrating.

Start the servers in separate terminals from the project directory.

```powershell
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

```powershell
cd frontend
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```
Demo accounts (demo only): `admin@academy.test` / `editor@academy.test`, password `Password123!`

AI: set `GEMINI_API_KEY` in `backend/.env`. Gemini free-tier availability and quotas depend on Google. Without a key the AI endpoint answers 503 and everything else works.

## Commands

| Task | Command |
|---|---|
| Backend tests | `cd backend && php artisan test` |
| Frontend tests | `cd frontend && npm test` |
| End-to-end test | `cd frontend && npm run test:e2e` (uses a mock API; `E2E_REAL_API=1` for the real one) |
| Frontend without PHP | `node frontend/tests/mock-api.mjs` then `LARAVEL_API_URL=http://localhost:8000/api/v1 npm run dev` (login `admin@academy.test` / `Password123!`) |

## Environment variables

Backend (`backend/.env`, template in `.env.example`): `DB_*`, `FRONTEND_URL`, `TRUSTED_PROXIES`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT`, `AI_DAILY_LIMIT`, `SEED_PASSWORD`.
Frontend (`frontend/.env.local`): `LARAVEL_API_URL` (server-side only), `NEXT_PUBLIC_SITE_URL`.
Never commit real keys.
