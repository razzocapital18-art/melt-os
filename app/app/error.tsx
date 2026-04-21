'use client';

export default function AppError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <section className="surface p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose-600">Something went wrong</p>
        <h1 className="mt-3 text-2xl font-semibold">We hit an unexpected error</h1>
        <p className="mt-2 text-sm text-aurix-muted">{error.message || 'Please retry. If this persists, contact support.'}</p>

        <button
          onClick={reset}
          className="mt-6 rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white"
          type="button"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
