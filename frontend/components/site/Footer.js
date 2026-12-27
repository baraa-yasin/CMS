import Link from 'next/link';

export default function Footer({ settings, items }) {
  const socials = [['Facebook', settings.social_facebook], ['Instagram', settings.social_instagram], ['LinkedIn', settings.social_linkedin]].filter(([, url]) => url);

  return (
    <footer className="mt-24 border-t border-line bg-ink text-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-extrabold">{settings.site_name}</p>
          {settings.tagline && <p className="mt-2 max-w-xs text-white/80">{settings.tagline}</p>}
        </div>

        <address className="not-italic text-white/90">
          <p className="font-semibold">Contact</p>
          <ul className="mt-2 space-y-1">
            {settings.contact_email && <li><a className="underline underline-offset-2" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>}
            {settings.contact_phone && <li>{settings.contact_phone}</li>}
            {settings.contact_address && <li>{settings.contact_address}</li>}
          </ul>
        </address>

        <nav aria-label="Footer">
          <p className="font-semibold">Quick links</p>
          <ul className="mt-2 space-y-1">
            {items.map((item) => (
              <li key={`${item.url}-${item.label}`}><Link className="underline-offset-2 hover:underline" href={item.url}>{item.label}</Link></li>
            ))}
            {socials.map(([name, url]) => (
              <li key={name}><a className="underline-offset-2 hover:underline" href={url} rel="noopener noreferrer" target="_blank">{name}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-sm text-white/70">{settings.footer_text}</div>
    </footer>
  );
}
