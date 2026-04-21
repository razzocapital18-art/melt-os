export default function AppLoading() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="mt-3 h-4 w-80 animate-pulse rounded bg-slate-100" />

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <article key={index} className="surface p-6">
            <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
            <div className="mt-3 h-7 w-16 animate-pulse rounded bg-slate-200" />
          </article>
        ))}
      </section>
    </main>
  );
}
