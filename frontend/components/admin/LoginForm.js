'use client';

import { useState } from 'react';
import FormField, { firstError } from '@/components/ui/FormField';
import Notice from '@/components/ui/Notice';

export default function LoginForm() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');

    try {
      const res = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      if (res.ok) {
        window.location.assign('/admin');
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.status === 422) setErrors(body.errors ?? {});
      else if (res.status === 429) setMessage('Too many sign-in attempts. Wait a minute and try again.');
      else setMessage('We could not sign you in right now. Please try again.');
    } catch {
      setMessage('Could not reach the server. Check your connection and try again.');
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Notice type="error">{message}</Notice>
      <FormField label="Email" name="email" type="email" required autoComplete="username" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} error={firstError(errors, 'email')} />
      <FormField label="Password" name="password" type="password" required autoComplete="current-password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} error={firstError(errors, 'password')} />
      <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
