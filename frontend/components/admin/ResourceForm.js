'use client';

import Link from 'next/link';
import { Fragment, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RESOURCES, emptyValues, toPayload } from '@/lib/adminResources';
import { adminFetch } from '@/lib/adminClient';
import FormField, { firstError } from '@/components/ui/FormField';
import Notice from '@/components/ui/Notice';
import { ErrorState, Skeleton } from '@/components/ui/States';
import AiAssistPanel from './AiAssistPanel';
import MediaPicker from './MediaPicker';
import { useAdminUser } from './AdminShell';

const SECTIONS = { publish: 'Publishing', seo: 'Search engine optimisation' };

export default function ResourceForm({ resourceKey, id }) {
  const config = RESOURCES[resourceKey];
  const router = useRouter();
  const user = useAdminUser();
  const isNew = id === 'new';

  const [values, setValues] = useState(() => emptyValues(config));
  const [coverUrl, setCoverUrl] = useState(null);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState({ type: 'success', text: '' });
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  const applyRecord = (record) => {
    setValues(Object.fromEntries(config.fields.map((f) => [f.name, f.type === 'password' ? '' : record[f.name] ?? (f.type === 'checkbox' ? false : '')])));
    setCoverUrl(record.cover_url ?? null);
  };

  useEffect(() => {
    if (isNew) return;
    adminFetch(`${resourceKey}/${id}`).then((res) => applyRecord(res.data)).catch(setLoadError).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceKey, id]);

  useEffect(() => {
    if (!config.categoryType) return;
    adminFetch('categories', { query: { type: config.categoryType, per_page: 100 } }).then((res) => setCategories(res.data)).catch(() => {});
  }, [config.categoryType]);

  if (config.adminOnly && user.role !== 'admin') {
    return <ErrorState title="You do not have access to this area">Only administrators can manage {config.label.toLowerCase()}.</ErrorState>;
  }
  if (loading) return <Skeleton lines={6} />;
  if (loadError) return <ErrorState title={`Could not load this ${config.singular}`} action={<Link href={`/admin/${resourceKey}`} className="btn btn-primary">Back to {config.label.toLowerCase()}</Link>}>{loadError.message}</ErrorState>;

  const set = (name) => (event) => setValues((v) => ({ ...v, [name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));

  async function onSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setNotice({ type: 'success', text: '' });
    try {
      const res = await adminFetch(isNew ? resourceKey : `${resourceKey}/${id}`, { method: isNew ? 'POST' : 'PUT', body: toPayload(config, values) });
      if (isNew) {
        router.replace(`/admin/${resourceKey}/${res.data.id}`);
        return;
      }
      applyRecord(res.data);
      setNotice({ type: 'success', text: values.status === 'published' ? 'Saved. This content is live on the public site.' : 'Saved.' });
    } catch (e) {
      if (e.status === 422) {
        setErrors(e.errors);
        setNotice({ type: 'error', text: 'Some fields need your attention. They are marked below.' });
      } else {
        setNotice({ type: 'error', text: e.message });
      }
    }
    setSaving(false);
  }

  function renderField(f) {
    const common = { label: f.label, name: f.name, error: firstError(errors, f.name) };
    const required = f.required || (f.requiredOnCreate && isNew);
    const counter = f.max ? `${String(values[f.name] ?? '').length} / ${f.max}` : null;
    const help = [f.help, counter].filter(Boolean).join(' ');

    switch (f.type) {
      case 'textarea':
        return <FormField {...common} as="textarea" rows={f.rows ?? 4} maxLength={f.max} help={help || undefined} value={values[f.name]} onChange={set(f.name)} />;
      case 'select':
        return <FormField {...common} as="select" required={required} value={values[f.name]} onChange={set(f.name)} help={help || undefined}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</FormField>;
      case 'category':
        return <FormField {...common} as="select" value={values[f.name] ?? ''} onChange={set(f.name)}><option value="">Uncategorised</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</FormField>;
      case 'checkbox':
        return (
          <div key={f.name}>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name={f.name} checked={Boolean(values[f.name])} onChange={set(f.name)} className="h-4 w-4" />{f.label}</label>
            {firstError(errors, f.name) && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{firstError(errors, f.name)}</p>}
          </div>
        );
      case 'media':
        return <MediaPicker key={f.name} label={f.label} value={values[f.name]} previewUrl={coverUrl} onChange={(m) => { setValues((v) => ({ ...v, [f.name]: m?.id ?? '' })); setCoverUrl(m?.url ?? null); }} />;
      default:
        return <FormField {...common} type={f.type} required={required} maxLength={f.max} help={help || undefined} autoComplete={f.type === 'password' ? 'new-password' : undefined} value={values[f.name] ?? ''} onChange={set(f.name)} />;
    }
  }

  const bySection = (section) => config.fields.filter((f) => f.section === section);
  const main = config.fields.filter((f) => !f.section);

  return (
    <form onSubmit={onSubmit} noValidate data-hydrated={hydrated} className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">{isNew ? `New ${config.singular}` : `Edit ${config.singular}`}</h1>
        <Link href={`/admin/${resourceKey}`} className="btn btn-secondary btn-sm">Back to {config.label.toLowerCase()}</Link>
      </div>

      <Notice type={notice.type}>{notice.text}</Notice>

      {config.ai && <AiAssistPanel tasks={config.ai} values={values} onApply={(patch) => setValues((v) => ({ ...v, ...patch }))} />}

      <div className="space-y-5">{main.map((field) => <Fragment key={field.name}>{renderField(field)}</Fragment>)}</div>

      {Object.entries(SECTIONS).map(([key, title]) => bySection(key).length > 0 && (
        <fieldset key={key} className="space-y-5 rounded-lg border border-line bg-white p-5">
          <legend className="px-2 text-lg font-bold">{title}</legend>
          {bySection(key).map((field) => <Fragment key={field.name}>{renderField(field)}</Fragment>)}
        </fieldset>
      ))}

      <div className="flex items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        <Link href={`/admin/${resourceKey}`} className="btn btn-secondary">Cancel</Link>
      </div>
    </form>
  );
}
