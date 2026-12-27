import Link from 'next/link';
import { getCourse } from '@/lib/api';
import { LEVELS, formatPrice } from '@/lib/format';
import { buildMetadata } from '@/lib/metadata';
import Markdown from '@/components/ui/Markdown';

export async function generateMetadata({ params }) {
  return buildMetadata(await getCourse((await params).slug));
}

export default async function CourseDetailPage({ params }) {
  const course = await getCourse((await params).slug);
  const askHref = `/contact?course=${course.id}&subject=${encodeURIComponent(`Question about ${course.title}`)}`;

  const facts = [
    ['Level', LEVELS[course.level] ?? course.level],
    course.duration_hours && ['Duration', `${course.duration_hours} hours`],
    ['Price', formatPrice(course.price)],
    course.category && ['Category', course.category.name],
  ].filter(Boolean);

  return (
    <article className="container-page py-12">
      <Link href="/courses" className="text-sm font-semibold text-horizon underline underline-offset-4">All courses</Link>
      <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{course.title}</h1>
      {course.summary && <p className="mt-4 max-w-2xl font-serif text-xl text-muted">{course.summary}</p>}

      <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="bg-white px-4 py-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8"><Link href={askHref} className="btn btn-primary">Ask about this course</Link></div>

      {course.cover_url && <img src={course.cover_url} alt="" className="mt-10 aspect-[16/7] w-full max-w-4xl rounded-lg object-cover" />}
      <div className="mt-10"><Markdown>{course.description}</Markdown></div>
    </article>
  );
}
