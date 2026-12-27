import Link from 'next/link';
import { getCategories, getPosts } from '@/lib/api';
import PostItem from '@/components/site/PostItem';
import Pagination from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';

export const metadata = { title: 'Blog', description: 'News, guides and announcements.' };

const one = (value) => (Array.isArray(value) ? value[0] : value);

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const category = one(sp.category);
  const [posts, categories] = await Promise.all([
    getPosts({ category, page: one(sp.page), per_page: 6 }),
    getCategories('post'),
  ]);

  const tab = (active) => `btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`;

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-extrabold md:text-5xl">Blog</h1>

      <nav aria-label="Article categories" className="mt-6 flex flex-wrap gap-2">
        <Link href="/blog" className={tab(!category)} aria-current={!category ? 'page' : undefined}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/blog?category=${c.slug}`} className={tab(category === c.slug)} aria-current={category === c.slug ? 'page' : undefined}>{c.name}</Link>
        ))}
      </nav>

      {posts.data.length > 0 ? (
        <ul className="mt-6">{posts.data.map((post) => <PostItem key={post.id} post={post} />)}</ul>
      ) : (
        <div className="mt-6"><EmptyState title="No articles here yet">Check back soon, or pick another category.</EmptyState></div>
      )}

      <Pagination meta={posts.meta} basePath="/blog" query={{ category }} />
    </div>
  );
}
