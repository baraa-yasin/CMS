import { API_URL } from '@/lib/config';

/** Public contact form -> Laravel POST /inquiries (write-only endpoint). */
export async function POST(request) {
  const payload = await request.json().catch(() => ({}));
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) headers['X-Forwarded-For'] = forwarded; // keep per-visitor rate limiting meaningful

  try {
    const res = await fetch(`${API_URL}/inquiries`, { method: 'POST', headers, body: JSON.stringify(payload), cache: 'no-store' });
    return Response.json(await res.json().catch(() => ({})), { status: res.status });
  } catch {
    return Response.json({ message: 'The service is unreachable.' }, { status: 502 });
  }
}
