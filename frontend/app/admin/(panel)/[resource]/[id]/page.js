import { notFound } from 'next/navigation';
import ResourceForm from '@/components/admin/ResourceForm';
import { resourceKeys } from '@/lib/adminResources';

export const metadata = { title: 'Edit' };

export default async function ResourceFormPage({ params }) {
  const { resource, id } = await params;
  if (!resourceKeys.includes(resource) || (id !== 'new' && !/^\d+$/.test(id))) notFound();
  return <ResourceForm resourceKey={resource} id={id} />;
}
