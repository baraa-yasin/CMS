/**
 * Declarative config for the admin CRUD screens. One generic list + form
 * component renders every resource, which keeps the admin code DRY.
 */
const seoFields = [
  { name: 'seo_title', label: 'SEO title', type: 'text', max: 70, section: 'seo', help: 'Shown in search results. Aim for 60 characters or fewer.' },
  { name: 'seo_description', label: 'SEO description', type: 'textarea', rows: 3, max: 160, section: 'seo', help: 'Shown under the title in search results. Aim for 155 characters or fewer.' },
];

const statusField = { name: 'status', label: 'Status', type: 'select', required: true, default: 'draft', options: [['draft', 'Draft (not public)'], ['published', 'Published (live)']], section: 'publish' };
const slugField = { name: 'slug', label: 'URL slug', type: 'text', section: 'publish', help: 'Leave empty to generate from the title.' };

export const RESOURCES = {
  courses: {
    label: 'Courses', singular: 'course', hasStatus: true, categoryType: 'course', ai: ['course_description', 'seo'],
    publicPath: (record) => `/courses/${record.slug}`,
    columns: [{ key: 'title', label: 'Title' }, { key: 'level', label: 'Level' }, { key: 'status', label: 'Status' }, { key: 'updated_at', label: 'Updated', date: true }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 2, max: 500 },
      { name: 'description', label: 'Description (Markdown)', type: 'textarea', rows: 10 },
      { name: 'category_id', label: 'Category', type: 'category' },
      { name: 'level', label: 'Level', type: 'select', required: true, options: [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']], default: 'beginner' },
      { name: 'duration_hours', label: 'Duration (hours)', type: 'number' },
      { name: 'price', label: 'Price (USD)', type: 'number', default: 0 },
      { name: 'is_featured', label: 'Show on the home page', type: 'checkbox' },
      { name: 'cover_media_id', label: 'Cover image', type: 'media' },
      slugField, statusField, ...seoFields,
    ],
  },
  posts: {
    label: 'Articles', singular: 'article', hasStatus: true, categoryType: 'post', ai: ['post_summary', 'seo'],
    publicPath: (record) => `/blog/${record.slug}`,
    columns: [{ key: 'title', label: 'Title' }, { key: 'status', label: 'Status' }, { key: 'updated_at', label: 'Updated', date: true }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 3, max: 500 },
      { name: 'body', label: 'Body (Markdown)', type: 'textarea', rows: 14 },
      { name: 'category_id', label: 'Category', type: 'category' },
      { name: 'cover_media_id', label: 'Cover image', type: 'media' },
      slugField, statusField, ...seoFields,
    ],
  },
  pages: {
    label: 'Pages', singular: 'page', hasStatus: true, ai: ['seo'],
    publicPath: (record) => `/${record.slug}`,
    columns: [{ key: 'title', label: 'Title' }, { key: 'slug', label: 'Slug' }, { key: 'status', label: 'Status' }, { key: 'updated_at', label: 'Updated', date: true }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { name: 'body', label: 'Content (Markdown)', type: 'textarea', rows: 14 },
      slugField, statusField, ...seoFields,
    ],
  },
  categories: {
    label: 'Categories', singular: 'category', hasStatus: false,
    columns: [{ key: 'name', label: 'Name' }, { key: 'type', label: 'Used for' }, { key: 'slug', label: 'Slug' }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 120 },
      { name: 'type', label: 'Used for', type: 'select', required: true, options: [['course', 'Courses'], ['post', 'Articles']], default: 'course' },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave empty to generate from the name.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    ],
  },
  users: {
    label: 'Users', singular: 'user', hasStatus: false, adminOnly: true,
    columns: [{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'is_active', label: 'Active', bool: true }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'password', label: 'Password', type: 'password', help: 'At least 8 characters. When editing, leave empty to keep the current password.', requiredOnCreate: true },
      { name: 'role', label: 'Role', type: 'select', required: true, options: [['editor', 'Editor (content only)'], ['admin', 'Admin (everything)']], default: 'editor' },
      { name: 'is_active', label: 'Account is active', type: 'checkbox', default: true },
    ],
  },
};

export const resourceKeys = Object.keys(RESOURCES);

/** Initial form state for a new record. */
export function emptyValues(config) {
  return Object.fromEntries(
    config.fields.map((f) => [f.name, f.default ?? (f.type === 'checkbox' ? false : f.type === 'category' || f.type === 'media' ? '' : '')]),
  );
}

/** Turn form state into an API payload (empty strings become null, numbers become numbers). */
export function toPayload(config, values) {
  const payload = {};
  for (const f of config.fields) {
    let v = values[f.name];
    if (f.type === 'number') v = v === '' || v === null ? null : Number(v);
    else if (f.type === 'checkbox') v = Boolean(v);
    else if (v === '') v = null;
    if (f.type === 'password' && v === null) continue; // keep existing password
    payload[f.name] = v;
  }
  return payload;
}
