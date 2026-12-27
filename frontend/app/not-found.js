import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="container-page flex min-h-screen flex-col items-start justify-center py-16">
      <p className="text-sm font-semibold text-muted">Error 404</p>
      <h1 className="mt-2 text-4xl font-extrabold">We could not find that page</h1>
      <p className="mt-3 max-w-prose text-muted">The link may be out of date, or the content may have been unpublished.</p>
      <Link href="/" className="btn btn-primary mt-6">Go to the home page</Link>
    </main>
  );
}
