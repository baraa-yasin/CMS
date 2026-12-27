'use client';

import { useState } from 'react';
import FormField, { firstError } from '@/components/ui/FormField';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

export default function ContactForm({ courseId, defaultSubject = '' }) {
  const [values, setValues] = useState({ ...EMPTY, subject: defaultSubject });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [notice, setNotice] = useState('');

  const set = (name) => (event) => setValues((v) => ({ ...v, [name]: event.target.value }));

  async function onSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    setErrors({});
    setNotice('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...values, course_id: courseId || null }),
      });
      const body = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setStatus('sent');
        setNotice(body.message ?? 'Thank you. We will get back to you soon.');
        setValues({ ...EMPTY, subject: defaultSubject });
        return;
      }
      if (res.status === 422) {
        setErrors(body.errors ?? {});
        setNotice('Please fix the highlighted fields.');
      } else if (res.status === 429) {
        setNotice('You have sent several messages in a short time. Please wait a minute and try again.');
      } else {
        setNotice('We could not send your message. Please try again later.');
      }
      setStatus('error');
    } catch {
      setNotice('We could not reach the server. Check your connection and try again.');
      setStatus('error');
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-describedby="contact-status">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Full name" name="name" required autoComplete="name" value={values.name} onChange={set('name')} error={firstError(errors, 'name')} />
        <FormField label="Email" name="email" type="email" required autoComplete="email" value={values.email} onChange={set('email')} error={firstError(errors, 'email')} />
        <FormField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} error={firstError(errors, 'phone')} />
        <FormField label="Subject (optional)" name="subject" value={values.subject} onChange={set('subject')} error={firstError(errors, 'subject')} />
      </div>
      <FormField label="Message" name="message" as="textarea" rows={6} required value={values.message} onChange={set('message')} error={firstError(errors, 'message')} help="At least 10 characters." />

      {/* Honeypot: invisible to people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input tabIndex={-1} autoComplete="off" name="website" value={values.website} onChange={set('website')} /></label>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p id="contact-status" role="status" className={status === 'sent' ? 'font-semibold text-horizon-dark' : 'font-semibold text-red-700'}>{notice}</p>
      </div>
    </form>
  );
}
