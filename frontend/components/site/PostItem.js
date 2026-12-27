import Link from 'next/link';
import { formatDate } from '@/lib/format';

export default function PostItem({ post }) {
  return (
    <li className="border-b border-line py-6 last:border-b-0">
      <article>
        <p className="text-sm text-muted">
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
          {post.category && <span> in {post.category.name}</span>}
        </p>
        <h3 className="mt-1 text-2xl font-bold">
          <Link href={`/blog/${post.slug}`} className="hover:text-horizon hover:underline">{post.title}</Link>
        </h3>
        {post.excerpt && <p className="mt-2 max-w-prose font-serif text-lg text-muted">{post.excerpt}</p>}
      </article>
    </li>
  );
}
