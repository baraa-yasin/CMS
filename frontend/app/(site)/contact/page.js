import { getSite } from '@/lib/api';
import ContactForm from '@/components/site/ContactForm';

export const metadata = { title: 'Contact us', description: 'Send us a question or ask about a course.' };

const one = (value) => (Array.isArray(value) ? value[0] : value);

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  const { settings } = await getSite();
  const courseId = /^\d+$/.test(one(sp.course) ?? '') ? Number(one(sp.course)) : null;
  const subject = (one(sp.subject) ?? '').slice(0, 190);

  return (
    <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h1 className="text-4xl font-extrabold md:text-5xl">Contact us</h1>
        <p className="mt-3 max-w-prose font-serif text-xl text-muted">Questions about a course, fees or start dates? Send a message and we will reply by email.</p>
        <div className="mt-8"><ContactForm courseId={courseId} defaultSubject={subject} /></div>
      </div>

      <aside aria-label="Contact details" className="h-fit rounded-lg border border-line bg-white p-6">
        <h2 className="text-xl font-bold">Other ways to reach us</h2>
        <dl className="mt-4 space-y-4">
          {settings.contact_email && <div><dt className="text-sm text-muted">Email</dt><dd><a className="text-horizon underline" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></dd></div>}
          {settings.contact_phone && <div><dt className="text-sm text-muted">Phone</dt><dd>{settings.contact_phone}</dd></div>}
          {settings.contact_address && <div><dt className="text-sm text-muted">Address</dt><dd>{settings.contact_address}</dd></div>}
        </dl>
      </aside>
    </div>
  );
}
