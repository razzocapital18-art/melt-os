export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <section className="surface p-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-aurix-muted">{description}</p>
    </section>
  );
}
