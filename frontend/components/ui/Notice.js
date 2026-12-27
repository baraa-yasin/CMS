/** Inline feedback. `status` is announced politely; `error` interrupts. */
export default function Notice({ type = 'success', children }) {
  if (!children) return null;
  const styles = type === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-horizon/30 bg-horizon-soft text-horizon-dark';
  return (
    <p role={type === 'error' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm font-semibold ${styles}`}>
      {children}
    </p>
  );
}
