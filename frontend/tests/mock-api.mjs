// In-memory stand-in for the Laravel API (same routes and JSON shapes). No PHP needed.
//   node tests/mock-api.mjs      (keep this window open, data resets when you stop it)
// Login: admin@academy.test / Password123!   (editor@academy.test works too)
import http from 'node:http';

const TOKENS = { 'mock-token': 1, 'mock-editor-token': 2 };
const USERS = [
  { id: 1, name: 'Academy Admin', email: 'admin@academy.test', role: 'admin', is_active: true },
  { id: 2, name: 'Academy Editor', email: 'editor@academy.test', role: 'editor', is_active: true },
];
const now = () => new Date().toISOString();
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
let nextId = 100;

const store = {
  categories: [
    { id: 1, name: 'Programming', slug: 'programming', type: 'course', description: null },
    { id: 2, name: 'Design', slug: 'design', type: 'course', description: null },
    { id: 5, name: 'News', slug: 'news', type: 'post', description: null },
    { id: 6, name: 'Guides', slug: 'guides', type: 'post', description: null },
  ],
  courses: [
    { id: 1, title: 'Full Stack Web Development', slug: 'full-stack-web-development', summary: 'Build complete websites with Laravel and Next.js.', description: '## What you will learn\n\n- APIs\n- React\n- Databases', level: 'intermediate', duration_hours: 120, price: '450.00', is_featured: true, status: 'published', category_id: 1, published_at: '2026-12-01T10:00:00Z', updated_at: now() },
    { id: 2, title: 'Python for Beginners', slug: 'python-for-beginners', summary: 'Start programming with Python.', description: 'Hands-on Python.', level: 'beginner', duration_hours: 40, price: '150.00', is_featured: true, status: 'published', category_id: 1, published_at: '2026-12-01T10:00:00Z', updated_at: now() },
    { id: 3, title: 'UI/UX Design Fundamentals', slug: 'ui-ux-design-fundamentals', summary: 'Research, wireframes and visual design.', description: 'Design basics.', level: 'beginner', duration_hours: 50, price: '200.00', is_featured: true, status: 'published', category_id: 2, published_at: '2026-12-01T10:00:00Z', updated_at: now() },
    { id: 4, title: 'Hidden Draft Course', slug: 'hidden-draft-course', summary: 'Not public.', description: 'Draft.', level: 'advanced', duration_hours: 10, price: '0.00', is_featured: false, status: 'draft', category_id: null, published_at: null, updated_at: now() },
  ],
  posts: [
    { id: 1, title: 'Welcome to Horizon Academy', slug: 'welcome', excerpt: 'We are opening our doors.', body: 'Body text.\n\n## Key points\n\n- Clear goals', status: 'published', category_id: 5, author: 'Academy Admin', published_at: '2026-12-02T10:00:00Z', updated_at: now() },
    { id: 2, title: 'Upcoming roadmap (draft)', slug: 'roadmap', excerpt: 'Internal.', body: 'Draft.', status: 'draft', category_id: 5, author: 'Academy Admin', published_at: null, updated_at: now() },
  ],
  pages: [
    { id: 1, title: 'About Us', slug: 'about', body: 'Horizon Academy is a training centre.\n\n## Our mission\n\nAccessible education.', status: 'published', published_at: '2026-12-01T10:00:00Z', updated_at: now() },
    { id: 2, title: 'Privacy Policy', slug: 'privacy', body: 'We collect only what you submit.', status: 'published', published_at: '2026-12-01T10:00:00Z', updated_at: now() },
    { id: 3, title: 'Terms of Use', slug: 'terms', body: 'Use this site lawfully.', status: 'published', published_at: '2026-12-01T10:00:00Z', updated_at: now() },
  ],
  users: USERS,
  inquiries: [
    { id: 1, name: 'Lina Haddad', email: 'lina@example.test', phone: null, subject: 'Start dates', message: 'When does the next Python cohort start?', status: 'new', course_id: 2, created_at: now() },
    { id: 2, name: 'Omar Nasser', email: 'omar@example.test', phone: '+970 59 000 0000', subject: 'Group discount', message: 'Do you offer discounts for groups of five?', status: 'in_progress', course_id: null, created_at: now() },
  ],
  media: [],
  settings: { site_name: 'Horizon Academy', tagline: "Practical skills for tomorrow's careers", footer_text: '© Horizon Academy. All rights reserved.', contact_email: 'info@horizon.test', contact_phone: '+970 9 000 0000', contact_address: '12 Example Street', logo_media_id: null },
  menu: [
    ['header', 'Home', '/'], ['header', 'Courses', '/courses'], ['header', 'Blog', '/blog'], ['header', 'About', '/about'], ['header', 'Contact', '/contact'],
    ['footer', 'Privacy Policy', '/privacy'], ['footer', 'Terms of Use', '/terms'],
  ].map(([location, label, url]) => ({ location, label, url })),
};

const SVG = (n) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='400' height='300' fill='#0B7A75'/><text x='200' y='160' font-size='26' fill='white' text-anchor='middle'>Image ${n}</text></svg>`)}`;
const catOf = (id) => { const c = store.categories.find((x) => x.id === id); return c ? { id: c.id, name: c.name, slug: c.slug, type: c.type } : null; };
const strip = (row, admin) => {
  const out = { ...row, category: catOf(row.category_id) };
  if (!admin) { delete out.status; delete out.updated_at; delete out.category_id; }
  return out;
};
const paginate = (items, q) => {
  const per = Math.max(1, Math.min(Number(q.get('per_page')) || 9, 100));
  const last = Math.max(1, Math.ceil(items.length / per));
  const page = Math.min(Math.max(Number(q.get('page')) || 1, 1), last);
  return { data: items.slice((page - 1) * per, page * per), meta: { current_page: page, last_page: last, per_page: per, total: items.length } };
};
const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(body === null ? undefined : JSON.stringify(body)); };
const invalid = (res, errors) => send(res, 422, { message: 'Validation failed.', errors });
const readBody = (req) => new Promise((resolve) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    if (!(req.headers['content-type'] ?? '').includes('json')) return resolve({});
    try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch { resolve({}); }
  });
});
const publicList = (rows, q, extra = () => true) => {
  let items = rows.filter((r) => r.status === 'published' && extra(r));
  if (q.get('q')) items = items.filter((r) => r.title.toLowerCase().includes(q.get('q').toLowerCase()));
  if (q.get('category')) items = items.filter((r) => catOf(r.category_id)?.slug === q.get('category'));
  if (q.get('level')) items = items.filter((r) => r.level === q.get('level'));
  if (q.get('featured')) items = items.filter((r) => r.is_featured);
  const p = paginate(items, q);
  return { ...p, data: p.data.map((r) => strip(r, false)) };
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const path = url.pathname.replace(/^\/api\/v1/, '');
  const q = url.searchParams;
  const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};
  const method = req.method;

  // ---------- public ----------
  if (path === '/site') {
    const { logo_media_id, ...settings } = store.settings;
    const logo = store.media.find((m) => m.id === Number(logo_media_id));
    return send(res, 200, { data: { settings: { ...settings, logo_url: logo?.url ?? null }, menu: { header: store.menu.filter((m) => m.location === 'header'), footer: store.menu.filter((m) => m.location === 'footer') } } });
  }
  if (path === '/categories') return send(res, 200, { data: store.categories.filter((c) => !q.get('type') || c.type === q.get('type')) });
  if (path === '/courses' && method === 'GET') return send(res, 200, publicList(store.courses, q));
  if (path === '/posts' && method === 'GET') return send(res, 200, publicList(store.posts, q));
  const pub = path.match(/^\/(courses|posts|pages)\/([^/]+)$/);
  if (pub && method === 'GET') {
    const row = store[pub[1]].find((r) => r.slug === pub[2] && r.status === 'published');
    return row ? send(res, 200, { data: strip(row, false) }) : send(res, 404, { message: 'Resource not found.' });
  }
  if (path === '/inquiries' && method === 'POST') {
    const errors = {};
    if (!body.name) errors.name = ['The name field is required.'];
    if (!/^\S+@\S+\.\S+$/.test(body.email ?? '')) errors.email = ['The email field must be a valid email address.'];
    if ((body.message ?? '').length < 10) errors.message = ['The message field must be at least 10 characters.'];
    if (Object.keys(errors).length) return invalid(res, errors);
    store.inquiries.unshift({ id: nextId++, name: body.name, email: body.email, phone: body.phone || null, subject: body.subject || null, message: body.message, status: 'new', course_id: body.course_id || null, created_at: now() });
    return send(res, 201, { message: 'Thank you. We will get back to you soon.' });
  }

  // ---------- auth ----------
  if (path === '/auth/login') {
    const user = USERS.find((u) => u.email === body.email);
    if (user && user.is_active && body.password === 'Password123!') return send(res, 200, { data: { token: user.id === 1 ? 'mock-token' : 'mock-editor-token', user } });
    return invalid(res, { email: ['These credentials do not match our records.'] });
  }
  const me = USERS.find((u) => u.id === TOKENS[(req.headers.authorization ?? '').replace('Bearer ', '')]);
  if (!me) return send(res, 401, { message: 'Unauthenticated.' });
  if (path === '/auth/me') return send(res, 200, { data: me });
  if (path === '/auth/logout') return send(res, 204, null);

  // ---------- admin ----------
  const adminOnly = /^\/admin\/(users|settings|menu)/.test(path);
  if (adminOnly && me.role !== 'admin') return send(res, 403, { message: 'This action is unauthorized.' });

  if (path === '/admin/dashboard') {
    const brief = (rows) => rows.map(({ id, title, status, updated_at }) => ({ id, title, status, updated_at }));
    const count = (rows) => ({ total: rows.length, published: rows.filter((r) => r.status === 'published').length, draft: rows.filter((r) => r.status === 'draft').length });
    return send(res, 200, { data: { counts: { courses: count(store.courses), posts: count(store.posts), pages: count(store.pages), media: store.media.length, inquiries_total: store.inquiries.length, inquiries_new: store.inquiries.filter((i) => i.status === 'new').length }, recent: { courses: brief(store.courses).slice(0, 5), posts: brief(store.posts).slice(0, 5), inquiries: store.inquiries.slice(0, 5) } } });
  }

  if (path === '/admin/ai/generate' && method === 'POST') {
    if (!body.title) return invalid(res, { title: ['The title field is required.'] });
    if (body.task === 'seo') return send(res, 200, { data: { task: 'seo', target: ['seo_title', 'seo_description'], result: { seo_title: `${body.title}: learn it`.slice(0, 60), seo_description: `A practical, hands-on course: ${body.title}.`.slice(0, 155) }, requires_approval: true } });
    return send(res, 200, { data: { task: body.task, target: body.task === 'post_summary' ? 'excerpt' : 'description', result: `(Demo text from the mock API.) A practical, hands-on introduction to ${body.title}, with real projects and mentor feedback.`, requires_approval: true } });
  }

  if (path === '/admin/settings') {
    if (method === 'PUT') Object.assign(store.settings, body);
    const logo = store.media.find((m) => m.id === Number(store.settings.logo_media_id));
    return send(res, 200, { data: { ...store.settings, logo_url: logo?.url ?? null } });
  }
  if (path === '/admin/menu') {
    if (method === 'PUT') {
      const bad = (body.items ?? []).findIndex((i) => !/^(\/|https?:\/\/)/.test(i.url ?? ''));
      if (bad >= 0) return invalid(res, { [`items.${bad}.url`]: ['The url field format is invalid.'] });
      store.menu = (body.items ?? []).map(({ location, label, url }) => ({ location, label, url }));
    }
    return send(res, 200, { data: store.menu });
  }

  if (path === '/admin/media') {
    if (method === 'POST') { const id = nextId++; const m = { id, url: SVG(id), original_name: `uploaded-image-${id}.png`, mime_type: 'image/png', size: 48_000, alt_text: null, created_at: now() }; store.media.unshift(m); return send(res, 201, { data: m }); }
    return send(res, 200, paginate(store.media, q));
  }
  const med = path.match(/^\/admin\/media\/(\d+)$/);
  if (med && method === 'DELETE') {
    const id = Number(med[1]);
    if (store.courses.some((c) => c.cover_media_id === id) || Number(store.settings.logo_media_id) === id) return send(res, 409, { message: 'This file is used by content and cannot be deleted.' });
    store.media = store.media.filter((m) => m.id !== id);
    return send(res, 204, null);
  }

  const inq = path.match(/^\/admin\/inquiries(?:\/(\d+))?(?:\/(status))?$/);
  if (inq) {
    const withCourse = (i) => ({ ...i, course: store.courses.find((c) => c.id === i.course_id) ? { id: i.course_id, title: store.courses.find((c) => c.id === i.course_id).title } : null });
    if (!inq[1]) {
      let items = store.inquiries;
      if (q.get('status')) items = items.filter((i) => i.status === q.get('status'));
      if (q.get('q')) { const t = q.get('q').toLowerCase(); items = items.filter((i) => [i.name, i.email, i.subject ?? ''].some((v) => v.toLowerCase().includes(t))); }
      const p = paginate(items, q);
      return send(res, 200, { ...p, data: p.data.map(withCourse) });
    }
    const row = store.inquiries.find((i) => i.id === Number(inq[1]));
    if (!row) return send(res, 404, { message: 'Resource not found.' });
    if (method === 'PATCH') {
      if (!['new', 'in_progress', 'resolved'].includes(body.status)) return invalid(res, { status: ['The selected status is invalid.'] });
      row.status = body.status;
    }
    if (method === 'DELETE') {
      if (me.role !== 'admin') return send(res, 403, { message: 'This action is unauthorized.' });
      store.inquiries = store.inquiries.filter((i) => i !== row);
      return send(res, 204, null);
    }
    return send(res, 200, { data: withCourse(row) });
  }

  const crud = path.match(/^\/admin\/(courses|posts|pages|categories|users)(?:\/(\d+))?(?:\/(publish|unpublish))?$/);
  if (crud) {
    const [, name, id, action] = crud;
    const rows = store[name];
    const nameField = ['categories', 'users'].includes(name) ? 'name' : 'title';
    const shape = (r) => (name === 'users' ? r : strip(r, true));

    if (!id && method === 'GET') {
      let items = [...rows];
      if (q.get('status')) items = items.filter((r) => r.status === q.get('status'));
      if (q.get('type')) items = items.filter((r) => r.type === q.get('type'));
      if (q.get('q')) items = items.filter((r) => String(r[nameField]).toLowerCase().includes(q.get('q').toLowerCase()));
      const p = paginate(items, q);
      return send(res, 200, { ...p, data: p.data.map(shape) });
    }
    if (!id && method === 'POST') {
      if (!body[nameField]) return invalid(res, { [nameField]: [`The ${nameField} field is required.`] });
      if (name === 'users' && !body.password) return invalid(res, { password: ['The password field is required.'] });
      const row = { id: nextId++, ...body, slug: body.slug || slugify(body[nameField]), published_at: body.status === 'published' ? now() : null, updated_at: now(), created_at: now() };
      delete row.password;
      if (row.category_id === '') row.category_id = null;
      rows.push(row);
      return send(res, 201, { data: shape(row) });
    }
    const row = rows.find((r) => r.id === Number(id));
    if (!row) return send(res, 404, { message: 'Resource not found.' });
    if (action) { row.status = action === 'publish' ? 'published' : 'draft'; row.published_at = action === 'publish' ? now() : null; }
    else if (method === 'PUT') {
      if (!body[nameField]) return invalid(res, { [nameField]: [`The ${nameField} field is required.`] });
      if (name === 'users' && row.id === me.id && (body.role !== 'admin' || body.is_active === false)) return invalid(res, { role: ['You cannot demote or deactivate your own account.'] });
      const { password, ...rest } = body;
      Object.assign(row, rest, { updated_at: now(), published_at: rest.status === 'published' ? row.published_at ?? now() : rest.status === 'draft' ? null : row.published_at });
    } else if (method === 'DELETE') {
      if (name === 'users' && row.id === me.id) return send(res, 403, { message: 'This action is unauthorized.' });
      store[name] = rows.filter((r) => r !== row);
      return send(res, 204, null);
    }
    return send(res, 200, { data: shape(row) });
  }

  return send(res, 404, { message: 'Resource not found.' });
}).listen(Number(process.env.MOCK_API_PORT || 8000), '127.0.0.1', () => console.log(`Mock Laravel API on port ${process.env.MOCK_API_PORT || 8000}`));
