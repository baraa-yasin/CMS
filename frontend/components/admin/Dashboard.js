'use client';

import Link from 'next/link';
import { useAdminData } from './useAdminData';
import { formatDate } from '@/lib/format';
import { ErrorState, Skeleton } from '@/components/ui/States';

export default function Dashboard() {
  const { data, error, loading, reload } = useAdminData('dashboard');

  if (loading) return <Skeleton lines={5} />;
  if (error) return <ErrorState title="Could not load the dashboard" action={<button className="btn btn-primary" onClick={reload}>Try again</button>}>{error.message}</ErrorState>;

  const { counts, recent } = data.data;
  const cards = [
    ['Courses', counts.courses.total, `${counts.courses.published} published, ${counts.courses.draft} drafts`, '/admin/courses'],
    ['Articles', counts.posts.total, `${counts.posts.published} published, ${counts.posts.draft} drafts`, '/admin/posts'],
    ['Pages', counts.pages.total, `${counts.pages.published} published`, '/admin/pages'],
    ['New inquiries', counts.inquiries_new, `${counts.inquiries_total} in total`, '/admin/inquiries'],
    ['Media files', counts.media, 'In the library', '/admin/media'],
  ];

  return (
    <div className="space-y-10">
      <section aria-label="Totals">
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(([label, value, hint, href]) => (
            <Link key={label} href={href} className="rounded-lg border border-line bg-white p-4 hover:border-horizon">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-display text-4xl font-extrabold">{value}</dd>
              <dd className="text-sm text-muted">{hint}</dd>
            </Link>
          ))}
        </dl>
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <RecentList title="Recently edited courses" items={recent.courses} href={(i) => `/admin/courses/${i.id}`} label={(i) => i.title} meta={(i) => `${i.status}, ${formatDate(i.updated_at)}`} empty="No courses yet." />
        <RecentList title="Recently edited articles" items={recent.posts} href={(i) => `/admin/posts/${i.id}`} label={(i) => i.title} meta={(i) => `${i.status}, ${formatDate(i.updated_at)}`} empty="No articles yet." />
        <RecentList title="Latest inquiries" items={recent.inquiries} href={() => '/admin/inquiries'} label={(i) => `${i.name}${i.subject ? `: ${i.subject}` : ''}`} meta={(i) => `${i.status.replace('_', ' ')}, ${formatDate(i.created_at)}`} empty="No inquiries yet." />
      </div>
    </div>
  );
}

function RecentList({ title, items, href, label, meta, empty }) {
  return (
    <section>
      <h2 className="text-lg font-bold">{title}</h2>
      {items.length === 0 ? <p className="mt-3 text-muted">{empty}</p> : (
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-white">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={href(item)} className="block px-4 py-3 hover:bg-horizon-soft">
                <span className="block font-semibold">{label(item)}</span>
                <span className="text-sm text-muted">{meta(item)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
