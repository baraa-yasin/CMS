# Horizon Academy CMS: Project Documentation

Full Stack Web Development capstone. Individual submission.
Stack: **Next.js 15 (React 19, JavaScript, Tailwind CSS 3)**, **Laravel 11 (PHP 8.2+, Sanctum)**, **MySQL/MariaDB**, AI provider called **only from Laravel**.

> Local demonstration edition. Test results below distinguish live MariaDB checks from mocked AI tests.

---

## 1. Requirements and planning (SDLC phase 1)

**Scope.** A responsive training-academy website with a mini CMS. Out of scope: student accounts, payments, video delivery. Course enrolment is an *inquiry* handled by staff.

**Roles**

| Capability | Visitor | Editor | Admin |
|---|---|---|---|
| Read published content, send contact form | yes | yes | yes |
| CRUD courses, articles, pages, categories, media | no | yes | yes |
| Publish / unpublish | no | yes | yes |
| Use AI assistant | no | yes | yes |
| View and triage inquiries | no | yes | yes |
| Delete inquiries | no | no | yes |
| Manage users, site settings, navigation | no | no | yes |

Enforcement is in Laravel (Policies, the `manage-site` gate, Form Request `authorize()`), never only in the UI.

**User stories and acceptance criteria**

| ID | Story | Acceptance criteria |
|---|---|---|
| V1 | Visitor sees a dynamic home page | Hero text, featured courses and latest articles come from the API; CTAs present |
| V2 | Visitor searches and filters courses | Search, category and level filters; pagination; only published items |
| V3 | Visitor opens a course | Detail by slug; real HTTP 404 for unknown or draft |
| V4 | Visitor reads articles | Category filter, pagination, detail page |
| V5 | Visitor sends an inquiry | Server-side validation, stored, success/error feedback, rate-limited |
| V6 | Visitor reads About, Privacy, Terms | CMS-managed; linked from footer |
| A1 | Staff sign in and out | Token auth, throttled, generic error message |
| A2 | Staff see an overview | Counts and recent activity |
| A3 | Staff manage courses, articles, pages, categories | CRUD, editable slug and SEO, draft/publish |
| A4 | Staff manage media | Type/size validated; used files cannot be deleted (409) |
| A5 | Staff manage inquiries | Search, filter, status new / in progress / resolved |
| A6 | Admin manages users and site settings | Roles, deactivate (revokes tokens), logo, footer, navigation |
| AI1 | Editor drafts text with AI | Generated via Laravel service; preview, edit, explicit approval; never auto-saved |
| AI2 | System protects the AI feature | Timeout, per-minute and daily limits, validated output, server-side key |

**Task plan.** (1) planning and design, (2) Laravel foundation, (3) CMS API, (4) public site, (5) admin dashboard, (6) AI feature, (7) tests, (8) documentation, video and defense.

## 2. Architecture (SDLC phase 2)

```mermaid
flowchart LR
  V[Visitor browser] -->|HTML| N
  E[Editor browser] -->|HTML + JS| N
  subgraph N[Next.js server]
    P[Public pages - SSR, no-store]
    PX[/api/admin proxy/]
    S[/api/session - login/]
    C[/api/contact/]
  end
  P -->|GET /api/v1/*| L
  PX -->|Bearer token from httpOnly cookie| L
  S --> L
  C --> L
  subgraph L[Laravel API]
    R[Routes, Form Requests, Policies]
    SV[Services: AiContentService]
    M[(MySQL / MariaDB)]
  end
  R --> M
  SV -->|HTTPS + secret key| AI[(AI provider)]
  R --> SV
```

Key decisions

* **Next.js holds no business logic, no database access and no AI secret.** It renders what Laravel returns.
* **The session token lives in an `httpOnly` cookie** set by a Next.js route handler. Browser JavaScript cannot read it. The `/api/admin/*` proxy attaches it server-side and only ever forwards to Laravel's `/admin/` prefix (no open proxy).
* **Pages are rendered per request (`no-store`)** so publishing is visible immediately. Unknown or draft content returns a real HTTP 404.
* **Admin screens are config-driven** (`lib/adminResources.js` plus one list and one form component) to stay DRY.
* **Laravel structure:** thin controllers; shared `AdminContentController` and `PublicContentController`; Form Requests for validation; Policies for authorization; API Resources for output; `Publishable` and `HasSlug` traits for the draft/publish workflow and unique slugs; `TextGenerator` interface so the AI provider can be swapped.

## 3. Database design (ERD)

```mermaid
erDiagram
  users ||--o{ courses : "created_by"
  users ||--o{ posts : "author_id"
  users ||--o{ media : "uploaded_by"
  categories ||--o{ courses : "category_id (null on delete)"
  categories ||--o{ posts : "category_id (null on delete)"
  media ||--o{ courses : "cover_media_id (restrict)"
  media ||--o{ posts : "cover_media_id (restrict)"
  courses ||--o{ inquiries : "course_id (null on delete)"
  users { bigint id PK string name string email UK string password string role bool is_active }
  categories { bigint id PK string name string slug UK string type }
  media { bigint id PK string original_name string path string mime_type int size string alt_text }
  courses { bigint id PK string title string slug UK text description string level decimal price bool is_featured string status ts published_at string seo_title string seo_description }
  posts { bigint id PK string title string slug UK string excerpt longtext body string status ts published_at string seo_title string seo_description }
  pages { bigint id PK string title string slug UK longtext body string status ts published_at }
  inquiries { bigint id PK string name string email string phone string subject text message string status }
  settings { string key PK text value }
  menu_items { bigint id PK string location string label string url int position bool is_active }
```

Integrity rules: slugs are unique; `media` FKs are `RESTRICT` (a used file cannot vanish) and the API also returns **409** with a clear message; category and course deletion use `SET NULL`.

## 4. REST API (contract)

Base URL `/api/v1`. JSON everywhere. Errors: `{ "message": "...", "errors": { "field": ["..."] } }`. Status codes: 200, 201, 204, 401, 403, 404, 409, 422, 429, 502, 503, 504. Lists return `{ data, links, meta }` (pagination via `?page=` and `?per_page=`).

**Public (no auth)**

| Method | Path | Notes |
|---|---|---|
| GET | `/site` | Settings (name, tagline, footer, contact, logo URL) and header/footer menus |
| GET | `/courses` | `q`, `category` (slug), `level`, `featured`, `page`, `per_page`. Published only |
| GET | `/courses/{slug}` | 404 if missing or draft |
| GET | `/posts`, `/posts/{slug}` | `q`, `category`, pagination |
| GET | `/pages/{slug}` | About, Privacy, Terms |
| GET | `/categories?type=course\|post` | |
| POST | `/inquiries` | Validated, honeypot, 5 per minute per IP. Write-only |

**Auth:** `POST /auth/login` (5 per minute per IP and email), `POST /auth/logout`, `GET /auth/me`.

**Admin** (`Authorization: Bearer <token>`, prefix `/admin`)

| Method | Path | Who |
|---|---|---|
| GET | `/dashboard` | Editor, Admin |
| GET, POST, GET/{id}, PUT/{id}, DELETE/{id} | `/courses`, `/posts`, `/pages`, `/categories` | Editor, Admin |
| POST | `/courses/{id}/publish`, `/unpublish` (same for posts, pages) | Editor, Admin |
| GET, POST, DELETE/{id} | `/media` | Editor, Admin (409 when in use) |
| GET, GET/{id}, PATCH/{id}/status, DELETE/{id} | `/inquiries` | Editor, Admin (delete: Admin only) |
| POST | `/ai/generate` | Editor, Admin, 10 per minute |
| CRUD | `/users` | Admin |
| GET, PUT | `/settings`, `/menu` | Admin |

**Examples**

```http
POST /api/v1/auth/login
{ "email": "admin@academy.test", "password": "Password123!" }
-> 200 { "data": { "token": "1|abc...", "user": { "id": 1, "role": "admin", ... } } }
```

```http
POST /api/v1/admin/courses            (Bearer token)
{ "title": "Intro to Laravel", "level": "beginner", "status": "draft", "price": 99 }
-> 201 { "data": { "id": 9, "slug": "intro-to-laravel", "status": "draft", ... } }

GET /api/v1/courses/intro-to-laravel   -> 404 { "message": "Resource not found." }   (draft)
POST /api/v1/admin/courses/9/publish   -> 200 { "data": { "status": "published" } }
GET /api/v1/courses/intro-to-laravel   -> 200
```

```http
POST /api/v1/admin/ai/generate
{ "task": "seo", "title": "Intro to Laravel", "content": "...", "language": "en" }
-> 200 { "data": { "task": "seo", "target": ["seo_title","seo_description"],
         "result": { "seo_title": "...", "seo_description": "..." }, "requires_approval": true } }
-> 429 daily limit | 502 provider error or bad format | 503 not configured | 504 timeout
```

## 5. Installation

Prerequisites: PHP 8.2+ (extensions `mbstring`, `pdo_mysql`, `pdo_sqlite`, `gd`, `xml`, `curl`), Composer, Node 20+, MySQL or MariaDB.

```bash
# Backend
mysql -u root -p -e "CREATE DATABASE academy_cms CHARACTER SET utf8mb4"
./setup-backend.sh                  # creates ./backend (Laravel 11) and applies this project's code
cd backend
php artisan migrate --seed
php artisan serve                   # http://localhost:8000

# Frontend (second terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev                         # http://localhost:3000
```

Demo accounts (seeded, **demo only**): `admin@academy.test` and `editor@academy.test`, password `Password123!` (override with `SEED_PASSWORD`).

To enable Gemini, put your key in `backend/.env` as `GEMINI_API_KEY=...` (the key never goes in the frontend or in Git). Google determines free-tier availability and quotas. Provider tests use simulated responses until a real key is configured.

## 6. AI workflow

```mermaid
sequenceDiagram
  participant Ed as Editor (Next.js UI)
  participant Px as Next.js /api/admin proxy
  participant Lv as Laravel AiController
  participant Sv as AiContentService
  participant Ai as AI provider
  Ed->>Px: Generate suggestion (task, title, context)
  Px->>Lv: POST /admin/ai/generate (Bearer token)
  Lv->>Lv: Authorize, validate, throttle (10/min)
  Lv->>Sv: generate(user, input)
  Sv->>Sv: Daily quota check
  Sv->>Ai: HTTPS call, 20 s timeout, server-side key
  Ai-->>Sv: Text
  Sv->>Sv: Strip HTML, clamp length, parse and validate JSON (SEO)
  Sv-->>Lv: { result, requires_approval: true }
  Lv-->>Ed: Suggestion only. Nothing saved
  Ed->>Ed: Preview and edit
  Ed->>Ed: Approve and insert (fills the form)
  Ed->>Lv: Save through normal CMS endpoint (editor's choice)
```

Responsible-use controls: suggestion only, never auto-saved or auto-published; editor-supplied text is wrapped in `<input>` delimiters and the model is told to treat it as data (prompt-injection mitigation); delimiter break-out is stripped; output is HTML-stripped and clamped to column limits; SEO output must be valid JSON; errors return safe messages and log only the status code; per-minute throttle plus a daily per-user quota; 20 s timeout; the provider can be replaced via the `TextGenerator` interface. Tasks: course description, article summary, SEO title and description, in English or Arabic.

## 7. Verification and test evidence (SDLC phase 4)

**Local verification**

| Check | Result |
|---|---|
| MariaDB 10.4 | Migrations and seeders completed; `/api/v1/courses` returned 7 courses and the home page returned HTTP 200 |
| Frontend `npm test` | 19 passed |
| Selected Laravel content and AI feature tests | 12 passed, 46 assertions; PHPUnit uses in-memory SQLite and mocked AI |
| Playwright isolated CMS flow and contact form | 2 passed using the mock API and isolated Next.js server |
| Responsive home check | 360, 768 and 1280 px returned 200 with no horizontal overflow; first Tab reached the skip link |
| Production build | `npm run build` completed successfully |
| Production UX checks | 27 passed across seven public routes and three viewport sizes, keyboard skip links, mobile navigation, course search and contact error feedback |
| Live CMS workflow | Created a draft, published it through Laravel on MariaDB, and opened the course on the public site |
| Live AI provider | Pending a configured API key and a real provider request |

Screenshots and the responsive check output are in `docs/screenshots/`. Keyboard and screen-reader review beyond the automated first-Tab check remains pending.

The live publishing check found that a new content form omitted its initial status. The form now defaults to draft for courses, articles and pages. A unit test covers the default and the live workflow passed after the change. Details are in `docs/live-cms-qa.json` and `docs/qa-results.json`.

**Earlier build-environment evidence**

| Check | Command | Result |
|---|---|---|
| Frontend unit/component tests | `cd frontend && npm test` | **18 passed, 0 failed** (contact form, AI approval flow, accessibility wiring, pagination, payload helpers) |
| Frontend production build | `npm run build` | Compiled successfully, 20 routes |
| PHP syntax of every backend file | `php -l` on all files | No syntax errors |
| Integration smoke test (Next.js build + mock API that mirrors the contract) | see table below | Passed |

Integration smoke test results (real HTTP against `next start`):

| Scenario | Expected | Actual |
|---|---|---|
| `/`, `/courses`, `/blog`, `/contact`, `/privacy`, course and article detail | 200 | 200 |
| Draft course, unknown slug, unpublished CMS page, unknown URL | 404 | 404 |
| Create draft via admin proxy, then public URL | 404 | 404 |
| After publish / after unpublish | 200 / 404 | 200 / 404 |
| `/admin` with no cookie | redirect to login | 307 |
| `/api/admin/*` with no cookie | 401 | 401 |
| Wrong password | 422 | 422 |
| Login cookie flags | httpOnly, SameSite=Lax, Secure in production | confirmed |
| Stale cookie on `/admin` | clears cookie, no redirect loop | confirmed |
| AI endpoint through proxy | result with `requires_approval: true` | confirmed |
| Contact form invalid / valid | 422 / 201 | 422 / 201 |
| Security headers | nosniff, DENY frame, referrer policy | present |

A defect found by this test and fixed: a streaming `loading.js` made missing pages return HTTP 200 (soft 404). Loading skeletons now live only on list routes, so detail routes return true 404s.

The full Laravel and Playwright suites have not been run in this local verification. Commands for the full suites are listed below. The isolated browser run uses `E2E_ISOLATED=1` to avoid the live servers.

```bash
cd backend && php artisan test
cd frontend && npm run test:e2e
```

Backend suites (PHPUnit feature tests, in-memory SQLite, AI provider mocked with `Http::fake()`): `AuthTest` (login, inactive, throttle, logout), `PermissionTest` (401 on all admin endpoints, 403 for editors on admin-only areas, user management), `CmsContentTest` (CRUD, slugs, validation shape, publish visibility, filters, pagination, LIKE escaping, 404 shape, dashboard), `MediaTest` (valid upload, wrong type, oversize, in-use 409), `InquiryTest` (persist, validation, honeypot, no public read, throttle, status workflow), `SiteSettingsTest` (settings, menu order, `javascript:` URL rejected), `AiFeatureTest` (success, nothing persisted, SEO JSON, clamping, malformed output, HTML stripped, provider 500, timeout, missing key, auth, validation, daily limit, delimiter break-out).

Playwright e2e (`e2e/cms-flow.spec.js`): login, create, AI suggest and approve, publish, view on the public page; draft is 404; contact form feedback. Runs against the mock API by default or the real API with `E2E_REAL_API=1`.

**Manual QA checklist** (complete before submission)

- [ ] 360 px, 768 px, 1280 px: no horizontal scroll; menus collapse; tables scroll inside their container
- [ ] Keyboard only: skip link, menus, forms, dialog (media picker), delete confirmations reachable; focus ring always visible
- [ ] Screen reader spot-check: labels, error announcements (`role="alert"`), status messages (`role="status"`)
- [ ] Error states: stop Laravel and reload public pages (error boundary), admin (error panel with retry); submit invalid forms; upload a PDF and a 3 MB image
- [ ] Draft content never appears publicly; unpublish removes it immediately
- [ ] Editor cannot open Users or Settings (UI hides, API returns 403)
- [ ] Delete media in use returns the 409 message
- [ ] AI: generate, edit, discard, approve, save; provider down shows a safe message

## 8. Security considerations

| Risk | Control |
|---|---|
| Broken access control | Sanctum auth on all `/admin`; Policies and gates server-side; Form Request `authorize()` runs before validation |
| Credential and token theft | httpOnly SameSite cookie; 8-hour token expiry; tokens revoked on logout and on deactivation; login throttle; generic login error |
| Injection | Eloquent bindings; LIKE wildcards escaped; Form Request validation on every write; mass assignment limited via `$fillable` (owner, status timestamps set server-side) |
| XSS | Content is Markdown rendered **without raw HTML**; React escapes output; menu URLs must start with `/` or `http(s)://` |
| Unsafe uploads | Content-based `mimes` check, 2 MB cap, hashed storage names, images only |
| Spam and abuse | Honeypot, throttles on login, inquiries and AI; daily AI quota |
| Secrets | `.env` only, `.env.example` has blank keys; AI key never reaches the browser; logs exclude keys, prompts and personal data |
| CORS and proxying | CORS limited to `FRONTEND_URL`; the Next.js proxy can only reach Laravel's `/admin/` prefix |
| Info leakage | Uniform JSON errors; 404 does not reveal model names |
| Headers | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |

## 9. Known limitations

1. Full test suites and live AI provider demonstration remain to be completed. Selected local results are recorded in section 7.
2. Content is single-language (English). Arabic is supported only as an AI output language; there is no RTL layout or translated content model.
3. Image uploads only (no PDF or video); no thumbnails or image resizing.
4. Daily AI quota is counted per request, including requests that later fail at the provider.
5. Publishing is immediate; no scheduled publishing or revision history.
6. The Laravel app is generated by `composer create-project` plus an overlay (`setup-backend.sh`), so `backend/` only exists after setup.
7. Login stores a bearer token in a Next.js cookie; there is no password reset or 2FA flow.

## 10. Improvement plan

Scheduled publishing and revision history; full bilingual content with RTL; image resizing and a CDN; password reset and 2FA; audit log of admin actions; Redis cache for public reads with on-publish invalidation; semantic search over courses; CI pipeline running both test suites; Docker Compose for one-command setup.

## 11. Git and SDLC evidence

Suggested commit sequence (use these as your history, one commit per step, with matching issues or tasks):
`docs: requirements, roles and user stories` -> `docs: ERD, architecture and API contract` -> `feat(api): migrations, models, seeders` -> `feat(api): auth, roles and policies` -> `feat(api): courses, posts, pages, categories CRUD with publish workflow` -> `feat(api): media upload and inquiries` -> `feat(api): site settings and menu` -> `feat(ai): AI service with limits and validation` -> `test(api): feature tests` -> `feat(web): layout, home, courses, blog, contact` -> `feat(web): admin shell, login, dashboard` -> `feat(web): generic CRUD, media picker` -> `feat(web): AI assistant panel` -> `test(web): component and e2e tests` -> `docs: README and documentation`.

Evidence map: Phase 1 section 1; Phase 2 sections 2-4 (add hand-drawn or Figma wireframes); Phase 3 repository history; Phase 4 section 7; Phase 5 sections 5, 9, 10.
