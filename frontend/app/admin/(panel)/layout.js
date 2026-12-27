import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { API_URL, TOKEN_COOKIE } from '@/lib/config';

export const dynamic = 'force-dynamic';

/** Resolves the signed-in user on the server; an invalid session clears the cookie via /api/session. */
async function currentUser() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, cache: 'no-store' });
    return res.ok ? (await res.json()).data : null;
  } catch {
    return null;
  }
}

export default async function PanelLayout({ children }) {
  const user = await currentUser();
  if (!user) redirect('/api/session');
  return <AdminShell user={user}>{children}</AdminShell>;
}
