import { Skeleton } from '@/components/ui/States';

// Only the list routes show a streaming skeleton. Detail routes must NOT have a
// loading boundary: streaming would send HTTP 200 before notFound() can return a real 404.
export default function Loading() {
  return <div className="container-page py-12"><Skeleton lines={6} /></div>;
}
