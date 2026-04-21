export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="surface p-6">
      <p className="text-sm text-aurix-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </article>
  );
}
