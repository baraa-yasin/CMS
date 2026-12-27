export function EmptyState({ title, children }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', children, action }) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-6 py-8">
      <h2 className="text-lg font-bold text-red-800">{title}</h2>
      {children && <p className="mt-2 text-red-800">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ lines = 3 }) {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-5 animate-pulse rounded bg-line" style={{ width: `${95 - i * 12}%` }} />
      ))}
    </div>
  );
}
