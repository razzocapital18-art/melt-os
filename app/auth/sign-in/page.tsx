import { SignInForm } from './sign-in-form';

export default function SignInPage() {
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6">
      <div className="surface w-full p-8">
        <h1 className="text-xl font-semibold">Sign in to Aurix</h1>
        <p className="mt-2 text-sm text-aurix-muted">
          {hasSupabase
            ? 'Use your work email to receive a secure magic link.'
            : 'Supabase env vars are missing. Development fallback is active using DEMO_USER_EMAIL.'}
        </p>

        {hasSupabase ? (
          <SignInForm />
        ) : (
          <div className="mt-6 rounded-lg border border-aurix-border bg-slate-50 p-3 text-sm text-aurix-muted">
            Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to enable real sign-in.
          </div>
        )}
      </div>
    </main>
  );
}
