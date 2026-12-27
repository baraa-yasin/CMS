import { notFound } from 'next/navigation';
import ResourceList from '@/components/admin/ResourceList';
import { RESOURCES, resourceKeys } from '@/lib/adminResources';

export async function generateMetadata({ params }) {
  const { resource } = await params;
  return { title: RESOURCES[resource]?.label ?? 'Admin' };
}

export default async function ResourceListPage({ params }) {
  const { resource } = await params;
  if (!resourceKeys.includes(resource)) notFound();
  return <ResourceList resourceKey={resource} />;
}
