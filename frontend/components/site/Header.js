'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Header({ siteName, logoUrl, items }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to main content
      </a>
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
          {logoUrl && <img src={logoUrl} alt="" className="h-8 w-8 rounded object-cover" />}
          {siteName}
        </Link>

        <button
          type="button"
          className="btn btn-secondary btn-sm md:hidden"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close menu' : 'Menu'}
        </button>

        <nav id="primary-nav" aria-label="Primary" className={`${open ? 'block' : 'hidden'} absolute left-0 top-16 w-full border-b border-line bg-paper px-4 py-3 md:static md:block md:w-auto md:border-0 md:p-0`}>
          <ul className="flex flex-col gap-1 md:flex-row md:gap-6">
            {items.map((item) => {
              const active = item.url === '/' ? pathname === '/' : pathname.startsWith(item.url);
              return (
                <li key={`${item.url}-${item.label}`}>
                  <Link
                    href={item.url}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`block rounded px-2 py-2 text-sm font-semibold hover:text-horizon ${active ? 'text-horizon underline decoration-2 underline-offset-8' : ''}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
