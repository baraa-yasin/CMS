import Link from 'next/link';

/** Server-rendered pagination. Works without JavaScript and preserves other query params. */
export default function Pagination({ meta, basePath, query = {} }) {
  if (!meta || meta.last_page <= 1) return null;

  const href = (page) => {
    const params = new URLSearchParams(Object.entries(query).filter(([, v]) => v));
    if (page > 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const { current_page: current, last_page: last } = meta;
  const pages = Array.from({ length: last }, (_, i) => i + 1).filter((p) => p === 1 || p === last || Math.abs(p - current) <= 1);
  const item = 'btn btn-secondary btn-sm min-w-10';

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center gap-2">
      {current > 1 && <Link href={href(current - 1)} rel="prev" className={item}>Previous</Link>}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span aria-hidden="true" className="text-muted">…</span>}
          <Link href={href(p)} aria-current={p === current ? 'page' : undefined} aria-label={`Page ${p}`} className={`${item} ${p === current ? '!border-ink !bg-ink !text-white' : ''}`}>{p}</Link>
        </span>
      ))}
      {current < last && <Link href={href(current + 1)} rel="next" className={item}>Next</Link>}
    </nav>
  );
}
