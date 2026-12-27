import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { getSite } from '@/lib/api';

// Content comes from the CMS and must never be frozen at build time.
export const dynamic = 'force-dynamic';

const FALLBACK = { settings: { site_name: 'Academy' }, menu: { header: [], footer: [] } };

export async function generateMetadata() {
  const site = await getSite().catch(() => FALLBACK);
  const name = site.settings.site_name;
  return { title: { default: name, template: `%s | ${name}` }, description: site.settings.tagline || undefined };
}

export default async function SiteLayout({ children }) {
  // If the API is down the shell still renders; each page shows its own error state.
  const site = await getSite().catch(() => FALLBACK);

  return (
    <>
      <Header siteName={site.settings.site_name} logoUrl={site.settings.logo_url} items={site.menu.header} />
      <main id="main" tabIndex={-1} className="min-h-[60vh]">{children}</main>
      <Footer settings={site.settings} items={site.menu.footer} />
    </>
  );
}
