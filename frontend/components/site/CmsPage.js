import { getPage } from '@/lib/api';
import { buildMetadata } from '@/lib/metadata';
import Markdown from '@/components/ui/Markdown';

/** Renders a CMS-managed page (About, Privacy, Terms) by slug. */
export default async function CmsPage({ slug }) {
  const page = await getPage(slug);
  return (
    <article className="container-page py-12">
      <h1 className="text-4xl font-extrabold md:text-5xl">{page.title}</h1>
      <div className="mt-8"><Markdown>{page.body}</Markdown></div>
    </article>
  );
}

export async function cmsPageMetadata(slug) {
  return buildMetadata(await getPage(slug));
}
