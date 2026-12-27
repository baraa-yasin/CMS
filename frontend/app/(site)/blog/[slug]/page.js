import Link from 'next/link';
import { getPost } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { buildMetadata } from '@/lib/metadata';
import Markdown from '@/components/ui/Markdown';

export async function generateMetadata({ params }) {
  return buildMetadata(await getPost((await params).slug));
}

export default async function PostPage({ params }) {
  const post = await getPost((await params).slug);

  return (
    <article className="container-page py-12">
      <Link href="/blog" className="text-sm font-semibold text-horizon underline underline-offset-4">All articles</Link>
      <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{post.title}</h1>
      <p className="mt-4 text-muted">
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
        {post.author && <span> by {post.author}</span>}
        {post.category && <span> in {post.category.name}</span>}
      </p>
      {post.cover_url && <img src={post.cover_url} alt="" className="mt-8 aspect-[16/7] w-full max-w-4xl rounded-lg object-cover" />}
      <div className="mt-8"><Markdown>{post.body}</Markdown></div>
    </article>
  );
}
