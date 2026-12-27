import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="container-page py-20">
      <p className="text-sm font-semibold text-muted">Error 404</p>
      <h1 className="mt-2 text-4xl font-extrabold">We could not find that page</h1>
      <p className="mt-3 max-w-prose text-muted">It may have moved, or it has not been published yet.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/courses" className="btn btn-primary">Browse courses</Link>
        <Link href="/" className="btn btn-secondary">Home</Link>
      </div>
    </div>
  );
}
