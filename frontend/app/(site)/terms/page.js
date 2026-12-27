import CmsPage, { cmsPageMetadata } from '@/components/site/CmsPage';

export const generateMetadata = () => cmsPageMetadata('terms');

export default function Page() {
  return <CmsPage slug="terms" />;
}
