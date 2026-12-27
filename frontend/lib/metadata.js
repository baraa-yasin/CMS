/** Build Next.js page metadata from CMS SEO fields, falling back to title/summary.
 *  The site name suffix comes from the title template in app/(site)/layout.js. */
export function buildMetadata({ seo_title, title, seo_description, summary, excerpt }) {
  return {
    title: seo_title || title,
    description: seo_description || summary || excerpt || undefined,
  };
}
