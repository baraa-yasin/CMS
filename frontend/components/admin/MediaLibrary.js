'use client';

import { useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { useAdminData } from './useAdminData';
import FormField from '@/components/ui/FormField';
import Notice from '@/components/ui/Notice';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';

const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function MediaLibrary() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAdminData('media', { page, per_page: 12 });
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [notice, setNotice] = useState({ type: 'success', text: '' });

  async function upload(event) {
    event.preventDefault();
    if (!file) return setNotice({ type: 'error', text: 'Choose a file to upload first.' });
    setBusy(true);
    const form = new FormData();
    form.append('file', file);
    if (alt) form.append('alt_text', alt);
    try {
      await adminFetch('media', { method: 'POST', body: form });
      setNotice({ type: 'success', text: 'Uploaded.' });
      setFile(null); setAlt('');
      event.target.reset();
      setPage(1); reload();
    } catch (e) {
      setNotice({ type: 'error', text: e.errors?.file?.[0] ?? e.message });
    }
    setBusy(false);
  }

  async function remove(m) {
    try {
      await adminFetch(`media/${m.id}`, { method: 'DELETE' });
      setNotice({ type: 'success', text: 'Deleted.' });
      reload();
    } catch (e) {
      // 409: still used by a course, article or the site logo
      setNotice({ type: 'error', text: e.message });
    }
    setConfirmId(null);
  }

  const items = data?.data ?? [];

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Media library</h1>

      <form onSubmit={upload} className="mt-6 grid max-w-2xl gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="media-file" className="mb-1 block text-sm font-semibold">Image file</label>
          <input id="media-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
          <p className="mt-1 text-sm text-muted">JPG, PNG or WebP, up to 2 MB.</p>
        </div>
        <FormField label="Description for screen readers" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={255} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
      </form>

      <div className="mt-4"><Notice type={notice.type}>{notice.text}</Notice></div>

      <div className="mt-6">
        {loading && <Skeleton lines={4} />}
        {error && <ErrorState title="Could not load the library" action={<button className="btn btn-primary" onClick={reload}>Try again</button>}>{error.message}</ErrorState>}
        {!loading && !error && items.length === 0 && <EmptyState title="No files yet">Upload your first image above.</EmptyState>}
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-lg border border-line bg-white">
              <img src={m.url} alt={m.alt_text || m.original_name} className="aspect-[4/3] w-full object-cover" />
              <div className="space-y-2 p-3 text-sm">
                <p className="truncate font-semibold">{m.original_name}</p>
                <p className="text-muted">{kb(m.size)}</p>
                {confirmId === m.id ? (
                  <div className="flex gap-2"><button type="button" className="btn btn-danger btn-sm" onClick={() => remove(m)}>Confirm delete</button><button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmId(null)}>Cancel</button></div>
                ) : (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmId(m.id)}>Delete</button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {data?.meta?.last_page > 1 && (
          <nav aria-label="Pagination" className="mt-6 flex items-center gap-3">
            <button type="button" className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
            <span className="text-sm text-muted">Page {page} of {data.meta.last_page}</span>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}
