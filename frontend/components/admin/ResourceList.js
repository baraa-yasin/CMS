'use client';

import Link from 'next/link';
import { useState } from 'react';
import { RESOURCES } from '@/lib/adminResources';
import { adminFetch } from '@/lib/adminClient';
import { formatDate } from '@/lib/format';
import { useAdminData } from './useAdminData';
import { useAdminUser } from './AdminShell';
import Notice from '@/components/ui/Notice';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';

const STATUS_STYLE = { published: 'bg-horizon-soft text-horizon-dark', draft: 'bg-dawn-soft text-ink' };

export default function ResourceList({ resourceKey }) {
  const config = RESOURCES[resourceKey];
  const user = useAdminUser();
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [term, setTerm] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [notice, setNotice] = useState({ type: 'success', text: '' });

  const { data, error, loading, reload } = useAdminData(resourceKey, { ...filters, per_page: 15 });

  if (config.adminOnly && user.role !== 'admin') {
    return <ErrorState title="You do not have access to this area">Only administrators can manage {config.label.toLowerCase()}.</ErrorState>;
  }

  async function run(action, success) {
    setNotice({ type: 'success', text: '' });
    try {
      await action();
      setNotice({ type: 'success', text: success });
      setConfirmId(null);
      reload();
    } catch (e) {
      setNotice({ type: 'error', text: e.message });
    }
  }

  const togglePublish = (row) =>
    run(() => adminFetch(`${resourceKey}/${row.id}/${row.status === 'published' ? 'unpublish' : 'publish'}`, { method: 'POST' }),
      row.status === 'published' ? 'Unpublished. It is no longer visible on the public site.' : 'Published. It is now live on the public site.');
  const remove = (row) => run(() => adminFetch(`${resourceKey}/${row.id}`, { method: 'DELETE' }), 'Deleted.');

  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">{config.label}</h1>
        <Link href={`/admin/${resourceKey}/new`} className="btn btn-primary">New {config.singular}</Link>
      </div>

      {config.hasStatus && (
        <form role="search" className="mt-6 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, q: term, page: 1 })); }}>
          <div>
            <label htmlFor="list-q" className="mb-1 block text-sm font-semibold">Search by title</label>
            <input id="list-q" type="search" value={term} onChange={(e) => setTerm(e.target.value)} className="field w-64" />
          </div>
          <div>
            <label htmlFor="list-status" className="mb-1 block text-sm font-semibold">Status</label>
            <select id="list-status" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))} className="field">
              <option value="">All</option><option value="published">Published</option><option value="draft">Draft</option>
            </select>
          </div>
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>
      )}

      <div className="mt-4"><Notice type={notice.type}>{notice.text}</Notice></div>

      <div className="mt-4">
        {loading && <Skeleton lines={5} />}
        {error && <ErrorState title={`Could not load ${config.label.toLowerCase()}`} action={<button className="btn btn-primary" onClick={reload}>Try again</button>}>{error.message}</ErrorState>}
        {!loading && !error && rows.length === 0 && (
          <EmptyState title={`No ${config.label.toLowerCase()} found`}>
            {filters.q || filters.status ? 'Try changing the search or status filter.' : `Create your first ${config.singular} to get started.`}
          </EmptyState>
        )}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">{config.label}</caption>
              <thead className="border-b border-line bg-paper">
                <tr>
                  {config.columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>)}
                  <th scope="col" className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((c) => (
                      <td key={c.key} className="px-4 py-3">
                        {c.key === 'status' ? <span className={`badge ${STATUS_STYLE[row.status]}`}>{row.status}</span>
                          : c.date ? formatDate(row[c.key])
                          : c.bool ? (row[c.key] ? 'Yes' : 'No')
                          : c.key === config.columns[0].key ? <Link href={`/admin/${resourceKey}/${row.id}`} className="font-semibold text-horizon underline underline-offset-2">{row[c.key]}</Link>
                          : String(row[c.key] ?? '')}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/admin/${resourceKey}/${row.id}`} className="btn btn-secondary btn-sm">Edit</Link>
                        {config.hasStatus && <button type="button" className="btn btn-secondary btn-sm" onClick={() => togglePublish(row)}>{row.status === 'published' ? 'Unpublish' : 'Publish'}</button>}
                        {config.hasStatus && row.status === 'published' && config.publicPath && <a href={config.publicPath(row)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">View</a>}
                        {confirmId === row.id ? (
                          <span className="flex items-center gap-2" role="group" aria-label={`Confirm deleting ${row.title ?? row.name}`}>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(row)}>Confirm delete</button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmId(null)}>Cancel</button>
                          </span>
                        ) : (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmId(row.id)}>Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && meta.last_page > 1 && (
          <nav aria-label="Pagination" className="mt-4 flex items-center gap-3">
            <button type="button" className="btn btn-secondary btn-sm" disabled={meta.current_page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Previous</button>
            <span className="text-sm text-muted">Page {meta.current_page} of {meta.last_page}</span>
            <button type="button" className="btn btn-secondary btn-sm" disabled={meta.current_page >= meta.last_page} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}
