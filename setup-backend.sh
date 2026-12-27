#!/usr/bin/env bash
# Creates a fresh Laravel 11 app in ./backend and applies the Academy CMS code on top.
# Requirements: PHP >= 8.2 (ext: mbstring, pdo_mysql, pdo_sqlite, gd, xml, curl), Composer, MySQL/MariaDB.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

[ -d backend ] || composer create-project laravel/laravel:^11.0 backend --prefer-dist
cd backend

# Sanctum + routes/api.php (our overlay replaces routes/api.php and bootstrap/app.php afterwards)
php artisan install:api --without-migration-prompt --no-interaction 2>/dev/null || php artisan install:api --no-interaction

cp -R "$ROOT/backend-overlay/." .

set_env() { # set_env KEY VALUE FILE
  if grep -qE "^#? *$1=" "$3"; then sed -i.bak -E "s|^#? *$1=.*|$1=$2|" "$3"; else echo "$1=$2" >> "$3"; fi
}
for f in .env.example .env; do
  set_env DB_CONNECTION mysql "$f"; set_env DB_HOST 127.0.0.1 "$f"; set_env DB_PORT 3306 "$f"
  set_env DB_DATABASE academy_cms "$f"; set_env DB_USERNAME root "$f"; set_env DB_PASSWORD "${DB_PASSWORD:-}" "$f"
  set_env FRONTEND_URL http://localhost:3000 "$f"; set_env TRUSTED_PROXIES 127.0.0.1 "$f"
  set_env AI_PROVIDER gemini "$f"; set_env GEMINI_MODEL gemini-3.5-flash-lite "$f"
  if ! grep -qE '^GEMINI_API_KEY=' "$f"; then echo 'GEMINI_API_KEY=' >> "$f"; fi
  set_env AI_TIMEOUT 20 "$f"; set_env AI_DAILY_LIMIT 50 "$f"
  rm -f "$f.bak"
done
# Never commit real secrets: .env is git-ignored by Laravel; only .env.example (blank AI key) is committed.

php artisan storage:link || true
echo
echo "Create the database first:  mysql -u root -p -e 'CREATE DATABASE academy_cms CHARACTER SET utf8mb4'"
echo "Then run:                   cd backend && php artisan migrate --seed && php artisan serve"
echo "Run tests:                  php artisan test"
