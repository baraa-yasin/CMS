'use client';

import { ErrorState } from '@/components/ui/States';

export default function SiteError({ error, reset }) {
  return (
    <div className="container-page py-16">
      <ErrorState
        title="We could not load this page"
        action={<button type="button" className="btn btn-primary" onClick={reset}>Try again</button>}
      >
        {error?.message || 'Please try again in a moment.'}
      </ErrorState>
    </div>
  );
}
