import { cookies } from 'next/headers';
import { API_URL, TOKEN_COOKIE } from '@/lib/config';

/**
 * Authenticated proxy: /api/admin/<path> -> Laravel /api/v1/admin/<path>.
 * It only ever targets the /admin/ prefix of the configured API, attaches the
 * session token server-side, and forwards the response untouched (incl. the
 * AI endpoint, so the provider key never leaves Laravel).
 */
async function proxy(request, { params }) {
  const { path } = await params;
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return Response.json({ message: 'Unauthenticated.' }, { status: 401 });

  const target = new URL(`${API_URL}/admin/${path.map(encodeURIComponent).join('/')}`);
  target.search = new URL(request.url).search;

  const headers = { Accept: 'application/json', Authorization: `Bearer ${token}` };
  const contentType = request.headers.get('content-type');
  if (contentType) headers['Content-Type'] = contentType;

  const hasBody = !['GET', 'HEAD'].includes(request.method);
  let upstream;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
    });
  } catch {
    return Response.json({ message: 'The API is unreachable.' }, { status: 502 });
  }

  return new Response(upstream.status === 204 ? null : await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
