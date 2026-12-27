import Dashboard from '@/components/admin/Dashboard';

export const metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-extrabold">Dashboard</h1>
      <Dashboard />
    </>
  );
}
