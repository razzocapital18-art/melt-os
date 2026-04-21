import Link from 'next/link';

export default function MarketingHomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <section className="surface p-10">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-aurix-muted">Aurix</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight">System of Record for AI Recommendation</h1>
        <p className="mt-4 max-w-2xl text-lg text-aurix-muted">
          Observe, diagnose, optimize, and attribute how AI engines recommend your brand.
        </p>
        <div className="mt-8 flex gap-3">
          <Link className="rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white" href="/auth/sign-in">
            Sign in
          </Link>
          <Link className="rounded-lg border border-aurix-border px-4 py-2 text-sm font-medium" href="/app">
            View app
          </Link>
        </div>
      </section>
    </main>
  );
}
