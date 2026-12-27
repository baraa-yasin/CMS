import Link from 'next/link';
import { getCategories, getCourses } from '@/lib/api';
import CourseFilters from '@/components/site/CourseFilters';
import CourseRow from '@/components/site/CourseRow';
import Pagination from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';

export const metadata = { title: 'Courses', description: 'Browse and filter our course catalogue.' };

const one = (value) => (Array.isArray(value) ? value[0] : value);

export default async function CoursesPage({ searchParams }) {
  const sp = await searchParams;
  const current = { q: one(sp.q), category: one(sp.category), level: one(sp.level) };

  const [courses, categories] = await Promise.all([
    getCourses({ ...current, page: one(sp.page), per_page: 8 }),
    getCategories('course'),
  ]);

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-extrabold md:text-5xl">Courses</h1>
      <div className="mt-8"><CourseFilters categories={categories} current={current} /></div>

      <p className="mt-6 text-muted" aria-live="polite">{courses.meta.total} {courses.meta.total === 1 ? 'course' : 'courses'} found</p>

      {courses.data.length > 0 ? (
        <ul className="mt-3 rounded-lg border border-line bg-white">
          {courses.data.map((course) => <CourseRow key={course.id} course={course} />)}
        </ul>
      ) : (
        <div className="mt-3">
          <EmptyState title="No courses match your filters">
            Try a different search or <Link href="/courses" className="text-horizon underline">clear the filters</Link>.
          </EmptyState>
        </div>
      )}

      <Pagination meta={courses.meta} basePath="/courses" query={current} />
    </div>
  );
}
