'use client';

import { useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { formatDate } from '@/lib/format';
import { useAdminData } from './useAdminData';
import { useAdminUser } from './AdminShell';
import Notice from '@/components/ui/Notice';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';

const STATUSES = [['new', 'New'], ['in_progress', 'In progress'], ['resolved', 'Resolved']];

export default function InquiryManager() {
  const user = useAdminUser();
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const [term, setTerm] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [notice, setNotice] = useState({ type: 'success', text: '' });
  const { data, error, loading, reload } = useAdminData('inquiries', { ...filters, per_page: 15 });

  async function changeStatus(row, status) {
    try {
      await adminFetch(`inquiries/${row.id}/status`, { method: 'PATCH', body: { status } });
      setNotice({ type: 'success', text: `Marked as ${status.replace('_', ' ')}.` });
      reload();
    } catch (e) { setNotice({ type: 'error', text: e.message }); }
  }

  async function remove(row) {
    try {
      await adminFetch(`inquiries/${row.id}`, { method: 'DELETE' });
      setNotice({ type: 'success', text: 'Deleted.' });
      setConfirmId(null); reload();
    } catch (e) { setNotice({ type: 'error', text: e.message }); }
  }

  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Inquiries</h1>

      <form role="search" className="mt-6 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, q: term, page: 1 })); }}>
        <div>
          <label htmlFor="inq-q" className="mb-1 block text-sm font-semibold">Search name, email or subject</label>
          <input id="inq-q" type="search" value={term} onChange={(e) => setTerm(e.target.value)} className="field w-72" />
        </div>
        <div>
          <label htmlFor="inq-status" className="mb-1 block text-sm font-semibold">Status</label>
          <select id="inq-status" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))} className="field">
            <option value="">All</option>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <button type="submit" className="btn btn-secondary">Search</button>
      </form>

      <div className="mt-4"><Notice type={notice.type}>{notice.text}</Notice></div>

      <div className="mt-4">
        {loading && <Skeleton lines={5} />}
        {error && <ErrorState title="Could not load inquiries" action={<button className="btn btn-primary" onClick={reload}>Try again</button>}>{error.message}</ErrorState>}
        {!loading && !error && rows.length === 0 && <EmptyState title="No inquiries found">{filters.q || filters.status ? 'Try changing the filters.' : 'Messages sent from the contact form will appear here.'}</EmptyState>}

        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="rounded-lg border border-line bg-white">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <span><span className="font-semibold">{row.name}</span> <span className="text-muted">{row.subject ? `: ${row.subject}` : ''}</span></span>
                  <span className="text-sm text-muted">{formatDate(row.created_at)}</span>
                </summary>
                <div className="space-y-4 border-t border-line px-4 py-4">
                  <dl className="grid gap-3 text-sm sm:grid-cols-3">
                    <div><dt className="text-muted">Email</dt><dd><a className="text-horizon underline" href={`mailto:${row.email}`}>{row.email}</a></dd></div>
                    <div><dt className="text-muted">Phone</dt><dd>{row.phone || 'Not given'}</dd></div>
                    <div><dt className="text-muted">About course</dt><dd>{row.course?.title || 'General'}</dd></div>
                  </dl>
                  <p className="whitespace-pre-wrap">{row.message}</p>
                  <div className="flex flex-wrap items-end gap-3">
                    <div>
                      <label htmlFor={`status-${row.id}`} className="mb-1 block text-sm font-semibold">Status</label>
                      <select id={`status-${row.id}`} value={row.status} onChange={(e) => changeStatus(row, e.target.value)} className="field">
                        {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                    {user.role === 'admin' && (confirmId === row.id ? (
                      <span className="flex gap-2"><button type="button" className="btn btn-danger btn-sm" onClick={() => remove(row)}>Confirm delete</button><button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmId(null)}>Cancel</button></span>
                    ) : <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmId(row.id)}>Delete</button>)}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>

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
