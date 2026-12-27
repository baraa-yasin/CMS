'use client';

import { useEffect, useRef, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { useAdminData } from './useAdminData';
import Notice from '@/components/ui/Notice';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';

/** Field control: shows the chosen image and opens a dialog to pick or upload one. */
export default function MediaPicker({ label, value, previewUrl, onChange }) {
  const dialogRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <div>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-4">
        {value && previewUrl ? <img src={previewUrl} alt="Selected image preview" className="h-20 w-32 rounded border border-line object-cover" /> : <span className="text-sm text-muted">{value ? `Image #${value} selected` : 'No image selected'}</span>}
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(true)}>{value ? 'Change image' : 'Choose image'}</button>
        {value && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onChange(null)}>Remove</button>}
      </div>

      <dialog ref={dialogRef} onClose={() => setOpen(false)} aria-labelledby="picker-title" className="w-full max-w-3xl rounded-lg p-0 backdrop:bg-ink/60">
        {open && <PickerBody onPick={(media) => { onChange(media); setOpen(false); }} onClose={() => setOpen(false)} />}
      </dialog>
    </div>
  );
}

function PickerBody({ onPick, onClose }) {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAdminData('media', { page, per_page: 12 });
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await adminFetch('media', { method: 'POST', body: form });
      onPick(res.data);
    } catch (e) {
      setUploadError(e.errors?.file?.[0] ?? e.message);
      setUploading(false);
    }
  }

  const items = data?.data ?? [];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="picker-title" className="text-xl font-bold">Choose an image</h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
      </div>

      <div className="mt-4">
        <label htmlFor="picker-upload" className="mb-1 block text-sm font-semibold">Upload a new image</label>
        <input id="picker-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={uploading} className="text-sm" />
        <p className="mt-1 text-sm text-muted">JPG, PNG or WebP, up to 2 MB.</p>
        <div className="mt-2"><Notice type="error">{uploadError}</Notice></div>
      </div>

      <div className="mt-6">
        {loading && <Skeleton lines={3} />}
        {error && <ErrorState title="Could not load the library" action={<button className="btn btn-primary" onClick={reload}>Try again</button>}>{error.message}</ErrorState>}
        {!loading && !error && items.length === 0 && <EmptyState title="The library is empty">Upload an image above.</EmptyState>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => onPick(m)} className="block w-full overflow-hidden rounded border border-line text-left hover:border-horizon">
                <img src={m.url} alt={m.alt_text || m.original_name} className="aspect-[4/3] w-full object-cover" />
                <span className="block truncate px-2 py-1 text-xs">{m.original_name}</span>
              </button>
            </li>
          ))}
        </ul>
        {data?.meta?.last_page > 1 && (
          <div className="mt-4 flex items-center gap-3">
            <button type="button" className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
            <span className="text-sm text-muted">Page {page} of {data.meta.last_page}</span>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page >= data.meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
