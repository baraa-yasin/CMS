# Horizon Academy CMS — presentation guide

The silent, captioned local walkthrough is in `demo/horizon-academy-walkthrough.webm`. It shows the public site, dashboard and publication of a sample course using the live local Laravel API and MariaDB. The video is a short visual aid. Record your own spoken presentation for the recommended 8–12 minute submission.

## Suggested 10-minute presentation

### 0:00–1:00 — Introduction
Introduce Horizon Academy as a training catalogue with a content management system. Explain that visitors browse courses and articles and submit inquiries. Staff maintain the content through the dashboard.

### 1:00–2:30 — Public site
Open the home page, browse courses, use the category and level filters, and open a course detail. Show the blog and contact form. Explain how the site retrieves current content from Laravel.

### 2:30–4:30 — Content management
Sign in with the demo editor or admin account. Create a course as a draft, edit its title and description, then publish it. Open the public course catalogue and locate the new item. Show the inquiries view and its status controls.

### 4:30–6:00 — AI assistance
Open the course editor and explain the suggestion, editing and approval steps. With a configured provider, generate a suggestion and approve it before saving. If no key is configured, disclose that the live request has not been demonstrated and show the mocked test result as supporting evidence.

### 6:00–7:30 — Architecture and data
Use the architecture and ERD in the PDF. Explain the roles of Next.js, Laravel and MariaDB. Open `frontend/lib/api.js`, `backend/routes/api.php`, a course model and its migration. Trace a public course request from the page to its API response.

### 7:30–9:00 — Verification
Show the test results in section 7 of the documentation and the responsive screenshots. Explain which tests use a mocked AI provider and which checks used the local MariaDB instance. Demonstrate one test command if time permits.

### 9:00–10:00 — Decisions and limitations
Explain one implementation decision, such as reusable resource forms, and one limitation you would address next. Be ready to change a small piece of code or diagnose a simple issue during the individual defense.

## Recording the local walkthrough again

With MariaDB, Laravel and Next.js running, install the Playwright Chromium browser and run `node scripts/record-demo.mjs` from `frontend/`. The script creates a published sample course and replaces the captioned video. To capture screenshots again, run `node scripts/capture-demo.mjs`.
