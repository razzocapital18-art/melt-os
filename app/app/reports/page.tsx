import { EmptyState } from '@/components/ui/empty-state';
import { getReportsForDefaultWorkspace } from '@/lib/db/queries';

export default async function ReportsPage() {
  const reports = await getReportsForDefaultWorkspace();

  if (!reports) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <div className="mt-8">
          <EmptyState title="No workspace available" description="Create a workspace to generate reporting data." />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Reports</h1>
      <p className="mt-2 text-sm text-aurix-muted">Operational reporting across scan activity, score trend, and audit feed.</p>

      <section className="surface mt-8 overflow-hidden">
        <header className="border-b border-aurix-border bg-slate-50 px-4 py-3 text-sm font-medium">Recent scan runs</header>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-aurix-border/70">
            <tr>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium">Domain</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Trigger</th>
            </tr>
          </thead>
          <tbody>
            {reports.recentScanRuns.map((run) => (
              <tr key={run.id} className="border-b border-aurix-border/70 last:border-0">
                <td className="px-4 py-3">{new Date(run.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">{run.domain.displayName}</td>
                <td className="px-4 py-3 capitalize">{run.status}</td>
                <td className="px-4 py-3 capitalize">{run.triggerType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-aurix-muted">Score trend</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {reports.scoreTrend.map((score) => (
              <li key={score.id} className="flex items-center justify-between rounded border border-aurix-border px-3 py-2">
                <span>{new Date(score.measuredAt).toLocaleDateString()}</span>
                <span className="font-semibold">{score.score.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-aurix-muted">Audit activity</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {reports.recentAuditEvents.map((event) => (
              <li key={event.id} className="rounded border border-aurix-border px-3 py-2">
                <p className="font-medium capitalize">{event.action} · {event.entityType}</p>
                <p className="mt-1 text-xs text-aurix-muted">{new Date(event.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
