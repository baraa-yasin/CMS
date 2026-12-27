'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useState } from 'react';

const AdminUserContext = createContext(null);
export const useAdminUser = () => useContext(AdminUserContext);

const NAV = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/courses', label: 'Courses' },
  { href: '/admin/posts', label: 'Articles' },
  { href: '/admin/pages', label: 'Pages' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/media', label: 'Media' },
  { href: '/admin/inquiries', label: 'Inquiries' },
  { href: '/admin/users', label: 'Users', adminOnly: true },
  { href: '/admin/settings', label: 'Site settings', adminOnly: true },
];

export default function AdminShell({ user, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    await fetch('/api/session', { method: 'DELETE' }).catch(() => {});
    window.location.assign('/admin/login');
  }

  const items = NAV.filter((item) => !item.adminOnly || user.role === 'admin');

  return (
    <AdminUserContext.Provider value={user}>
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to main content</a>
      <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
        <aside className="bg-ink text-white md:sticky md:top-0 md:h-screen md:overflow-y-auto">
          <div className="flex items-center justify-between px-4 py-4 md:block">
            <p className="font-display text-lg font-extrabold">Admin</p>
            <button type="button" className="btn btn-sm border-white/40 text-white md:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((v) => !v)}>
              {open ? 'Close menu' : 'Menu'}
            </button>
          </div>

          <nav id="admin-nav" aria-label="Admin" className={`${open ? 'block' : 'hidden'} px-2 pb-4 md:block`}>
            <ul className="space-y-1">
              {items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}
                      className={`block rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10 ${active ? 'bg-white/15' : 'text-white/85'}`}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 border-t border-white/15 px-3 pt-4 text-sm">
              <p className="font-semibold">{user.name}</p>
              <p className="text-white/70">{user.role === 'admin' ? 'Administrator' : 'Editor'}</p>
              <button type="button" onClick={logout} disabled={busy} className="btn btn-sm mt-3 w-full border-white/40 text-white hover:bg-white/10">
                {busy ? 'Signing out…' : 'Sign out'}
              </button>
              <Link href="/" target="_blank" className="mt-3 block text-white/80 underline underline-offset-2">View public site</Link>
            </div>
          </nav>
        </aside>

        <main id="admin-main" tabIndex={-1} className="min-w-0 px-4 py-8 sm:px-8">{children}</main>
      </div>
    </AdminUserContext.Provider>
  );
}
