'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { useAdminUser } from './AdminShell';
import FormField, { firstError } from '@/components/ui/FormField';
import Notice from '@/components/ui/Notice';
import { ErrorState, Skeleton } from '@/components/ui/States';
import MediaPicker from './MediaPicker';

const FIELDS = [
  ['site_name', 'Site name', 'text', true], ['tagline', 'Tagline (shown on the home page)', 'text'],
  ['footer_text', 'Footer text', 'text'], ['contact_email', 'Contact email', 'email'],
  ['contact_phone', 'Contact phone', 'text'], ['contact_address', 'Address', 'text'],
  ['social_facebook', 'Facebook URL', 'url'], ['social_instagram', 'Instagram URL', 'url'], ['social_linkedin', 'LinkedIn URL', 'url'],
];

export default function SettingsManager() {
  const user = useAdminUser();
  const [values, setValues] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null);
  const [menu, setMenu] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState(null);
  const [notice, setNotice] = useState({ type: 'success', text: '' });

  useEffect(() => {
    if (user.role !== 'admin') return;
    Promise.all([adminFetch('settings'), adminFetch('menu')])
      .then(([s, m]) => {
        const { logo_url, ...rest } = s.data;
        setValues(rest); setLogoUrl(logo_url);
        setMenu(m.data.map(({ location, label, url }) => ({ location, label, url })));
      })
      .catch(setLoadError);
  }, [user.role]);

  if (user.role !== 'admin') return <ErrorState title="You do not have access to this area">Only administrators can change site settings.</ErrorState>;
  if (loadError) return <ErrorState title="Could not load settings">{loadError.message}</ErrorState>;
  if (!values) return <Skeleton lines={6} />;

  const setField = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  async function save(kind) {
    setErrors({}); setNotice({ type: 'success', text: '' });
    try {
      if (kind === 'settings') {
        const body = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? null : v]));
        await adminFetch('settings', { method: 'PUT', body });
        setNotice({ type: 'success', text: 'Site settings saved.' });
      } else {
        await adminFetch('menu', { method: 'PUT', body: { items: menu } });
        setNotice({ type: 'success', text: 'Navigation saved.' });
      }
    } catch (e) {
      setErrors(e.errors ?? {});
      setNotice({ type: 'error', text: e.status === 422 ? 'Some fields need your attention.' : e.message });
    }
  }

  const updateItem = (i, patch) => setMenu((m) => m.map((item, idx) => (idx === i ? { ...item, ...patch } : item)));
  const move = (i, dir) => setMenu((m) => { const n = [...m]; const j = i + dir; if (j < 0 || j >= n.length) return m; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <div className="max-w-3xl space-y-12">
      <h1 className="text-3xl font-extrabold">Site settings</h1>
      <Notice type={notice.type}>{notice.text}</Notice>

      <form onSubmit={(e) => { e.preventDefault(); save('settings'); }} noValidate className="space-y-5">
        <h2 className="text-xl font-bold">Branding, contact details and footer</h2>
        <MediaPicker label="Logo" value={values.logo_media_id} previewUrl={logoUrl} onChange={(m) => { setValues((v) => ({ ...v, logo_media_id: m?.id ?? '' })); setLogoUrl(m?.url ?? null); }} />
        {FIELDS.map(([name, label, type, required]) => (
          <FormField key={name} label={label} name={name} type={type} required={required} value={values[name] ?? ''} onChange={setField(name)} error={firstError(errors, name)} />
        ))}
        <button type="submit" className="btn btn-primary">Save settings</button>
      </form>

      <form onSubmit={(e) => { e.preventDefault(); save('menu'); }} noValidate className="space-y-4">
        <h2 className="text-xl font-bold">Navigation</h2>
        <p className="text-sm text-muted">Links appear in the order listed. Use a path such as /courses or a full https:// address.</p>
        {menu.map((item, i) => (
          <fieldset key={i} className="grid gap-3 rounded-lg border border-line bg-white p-4 sm:grid-cols-[8rem_1fr_1fr]">
            <legend className="px-1 text-sm font-semibold">Link {i + 1}</legend>
            <FormField as="select" label="Where" value={item.location} onChange={(e) => updateItem(i, { location: e.target.value })}><option value="header">Header</option><option value="footer">Footer</option></FormField>
            <FormField label="Label" required value={item.label} onChange={(e) => updateItem(i, { label: e.target.value })} error={firstError(errors, `items.${i}.label`)} />
            <FormField label="Address" required value={item.url} onChange={(e) => updateItem(i, { url: e.target.value })} error={firstError(errors, `items.${i}.url`)} />
            <div className="flex gap-2 sm:col-span-3">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => move(i, -1)} disabled={i === 0}>Move up</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => move(i, 1)} disabled={i === menu.length - 1}>Move down</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setMenu((m) => m.filter((_, idx) => idx !== i))}>Remove</button>
            </div>
          </fieldset>
        ))}
        <div className="flex gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setMenu((m) => [...m, { location: 'header', label: '', url: '/' }])}>Add link</button>
          <button type="submit" className="btn btn-primary">Save navigation</button>
        </div>
      </form>
    </div>
  );
}
