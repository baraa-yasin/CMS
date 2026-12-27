import Link from 'next/link';
import { LEVELS } from '@/lib/format';

/** Plain GET form: filtering works with no client JavaScript and gives shareable URLs. */
export default function CourseFilters({ categories, current }) {
  const hasFilters = current.q || current.category || current.level;
  return (
    <form action="/courses" method="get" role="search" aria-label="Filter courses" className="grid gap-4 rounded-lg border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
      <div>
        <label htmlFor="f-q" className="mb-1 block text-sm font-semibold">Search</label>
        <input id="f-q" name="q" type="search" defaultValue={current.q ?? ''} placeholder="Course title" className="field" />
      </div>
      <div>
        <label htmlFor="f-cat" className="mb-1 block text-sm font-semibold">Category</label>
        <select id="f-cat" name="category" defaultValue={current.category ?? ''} className="field">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-level" className="mb-1 block text-sm font-semibold">Level</label>
        <select id="f-level" name="level" defaultValue={current.level ?? ''} className="field">
          <option value="">Any level</option>
          {Object.entries(LEVELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary">Apply filters</button>
        {hasFilters && <Link href="/courses" className="btn btn-secondary">Clear</Link>}
      </div>
    </form>
  );
}
