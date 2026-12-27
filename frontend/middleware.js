import { NextResponse } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/config';

/**
 * UX guard only: sends visitors without a session to the login page.
 * Real authorization is enforced by Laravel on every API call.
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(TOKEN_COOKIE);
  const isLogin = pathname === '/admin/login';

  if (!hasSession && !isLogin) return NextResponse.redirect(new URL('/admin/login', request.url));
  if (hasSession && isLogin) return NextResponse.redirect(new URL('/admin', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
