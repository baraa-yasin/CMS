import Link from 'next/link';
import { LEVELS, formatPrice } from '@/lib/format';

/** One line of the course catalogue: the signature element of the public site. */
export default function CourseRow({ course }) {
  return (
    <li className="border-b border-line last:border-b-0">
      <Link href={`/courses/${course.slug}`} className="grid gap-3 px-4 py-5 transition-colors hover:bg-horizon-soft sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:px-6">
        <span>
          <span className="block font-display text-xl font-bold">{course.title}</span>
          {course.summary && <span className="mt-1 block text-muted">{course.summary}</span>}
          {course.category && <span className="mt-2 block text-sm font-semibold text-horizon">{course.category.name}</span>}
        </span>
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <dt className="sr-only">Level</dt>
            <dd><span className="badge bg-dawn-soft text-ink">{LEVELS[course.level] ?? course.level}</span></dd>
          </div>
          {course.duration_hours && (
            <div><dt className="sr-only">Duration</dt><dd>{course.duration_hours} hours</dd></div>
          )}
          <div><dt className="sr-only">Price</dt><dd className="font-display text-lg font-bold">{formatPrice(course.price)}</dd></div>
        </dl>
      </Link>
    </li>
  );
}
