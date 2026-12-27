import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { API_URL, TOKEN_COOKIE } from '@/lib/config';

const EIGHT_HOURS = 8 * 60 * 60; // matches the Sanctum token lifetime set in Laravel

/** POST /api/session: log in. The Laravel token is stored in an httpOnly cookie. */
export async function POST(request) {
  const credentials = await request.json().catch(() => ({}));

  let res;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: credentials.email, password: credentials.password }),
      cache: 'no-store',
    });
  } catch {
    return Response.json({ message: 'The API is unreachable.' }, { status: 502 });
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) return Response.json(body, { status: res.status });

  (await cookies()).set(TOKEN_COOKIE, body.data.token, {
    httpOnly: true,
    sameSite: 'lax',
    // Set COOKIE_SECURE=false only for a local http:// demo of the production build.
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: EIGHT_HOURS,
  });
  return Response.json({ data: { user: body.data.user } });
}

/** DELETE /api/session: log out (revoke the token in Laravel, then clear the cookie). */
export async function DELETE() {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE)?.value;
  if (token) {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
    }).catch(() => {}); // best effort: the cookie is cleared either way
  }
  store.delete(TOKEN_COOKIE);
  return new Response(null, { status: 204 });
}

/** GET /api/session: clear an expired/invalid cookie and go to the login page. */
export async function GET(request) {
  const response = NextResponse.redirect(new URL('/admin/login', request.url));
  response.cookies.delete(TOKEN_COOKIE);
  return response;
}
