import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-lg border border-line bg-white p-8">
        <h1 className="text-2xl font-extrabold">Sign in to the dashboard</h1>
        <p className="mb-6 mt-2 text-muted">Use the account your administrator gave you.</p>
        <LoginForm />
      </div>
    </main>
  );
}
