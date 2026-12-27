import Link from 'next/link';
import { getCourses, getPosts, getSite } from '@/lib/api';
import CourseRow from '@/components/site/CourseRow';
import PostItem from '@/components/site/PostItem';
import { EmptyState } from '@/components/ui/States';

export default async function HomePage() {
  const [site, featured, all, posts] = await Promise.all([
    getSite(),
    getCourses({ featured: 1, per_page: 4 }),
    getCourses({ per_page: 1 }),
    getPosts({ per_page: 3 }),
  ]);
  const { settings } = site;

  return (
    <>
      <section className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:py-20">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.05] md:text-6xl">{settings.tagline || settings.site_name}</h1>
          <p className="mt-6 max-w-md font-serif text-xl text-muted">
            {all.meta.total > 0
              ? `${all.meta.total} courses open for enrolment. Pick one, or tell us your goal and we will point you to the right one.`
              : 'Our course catalogue is being prepared. Contact us to hear about upcoming intakes.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/courses" className="btn btn-primary">Browse all courses</Link>
            <Link href="/contact" className="btn btn-secondary">Ask a question</Link>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-white">
          <h2 className="border-b border-line px-4 py-4 text-lg font-bold sm:px-6">Featured courses</h2>
          {featured.data.length > 0 ? (
            <ul>{featured.data.map((course) => <CourseRow key={course.id} course={course} />)}</ul>
          ) : (
            <div className="p-4"><EmptyState title="No featured courses yet">Mark a course as featured in the admin dashboard to show it here.</EmptyState></div>
          )}
        </div>
      </section>

      <section aria-labelledby="latest-heading" className="container-page mt-8">
        <div className="flex items-end justify-between gap-4">
          <h2 id="latest-heading" className="text-3xl font-extrabold">Latest articles</h2>
          <Link href="/blog" className="font-semibold text-horizon underline underline-offset-4">All articles</Link>
        </div>
        {posts.data.length > 0 ? (
          <ul className="mt-4">{posts.data.map((post) => <PostItem key={post.id} post={post} />)}</ul>
        ) : (
          <div className="mt-4"><EmptyState title="No articles yet">Published articles will appear here.</EmptyState></div>
        )}
      </section>

      <section className="container-page mt-16">
        <div className="rounded-lg bg-horizon px-6 py-10 text-white sm:px-10">
          <h2 className="text-3xl font-extrabold">Not sure which course fits?</h2>
          <p className="mt-2 max-w-xl text-white/90">Send us a short message about your goals and we will reply with a recommendation.</p>
          <Link href="/contact" className="btn mt-6 border-white bg-white text-horizon-dark hover:bg-horizon-soft">Contact us</Link>
        </div>
      </section>
    </>
  );
}
