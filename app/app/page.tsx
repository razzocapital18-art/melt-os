import Link from 'next/link';
import { EmptyState } from '@/components/ui/empty-state';
import { StatCard } from '@/components/ui/stat-card';
import { getDefaultWorkspace, getOverviewStats } from '@/lib/db/queries';

export default async function AppOverviewPage() {
  const workspace = await getDefaultWorkspace();

  if (!workspace) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <EmptyState
          title="No workspace found"
          description="Create your first workspace and domain to start recommendation monitoring."
        />
        <div className="mt-4">
          <Link className="inline-flex rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white" href="/app/onboarding">
            Start onboarding
          </Link>
        </div>
      </main>
    );
  }

  const stats = await getOverviewStats(workspace.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{workspace.name}</h1>
      <p className="mt-2 text-sm text-aurix-muted">Recommendation intelligence workspace overview.</p>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <StatCard label="Domains" value={stats.domains} />
        <StatCard label="Prompts" value={stats.prompts} />
        <StatCard label="Competitors" value={stats.competitors} />
        <StatCard label="Scan Runs" value={stats.scanRuns} />
        <StatCard label="Open Issues" value={stats.openIssues} />
        <StatCard label="Recommendation Score" value={stats.latestScore?.score?.toFixed(1) ?? 'N/A'} />
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="surface p-6">
          <p className="text-sm text-aurix-muted">Recommendation Share</p>
          <p className="mt-2 text-2xl font-semibold">
            {stats.latestScore ? `${(stats.latestScore.recommendationShare * 100).toFixed(1)}%` : 'N/A'}
          </p>
        </article>
        <article className="surface p-6">
          <p className="text-sm text-aurix-muted">Top Opportunity</p>
          <p className="mt-2 text-lg font-semibold">{stats.topOpportunity?.title ?? 'No opportunities yet'}</p>
          <p className="mt-1 text-sm text-aurix-muted">
            {stats.topOpportunity?.recommendation ?? 'Issues and opportunities will populate after scoring jobs run.'}
          </p>
        </article>
      </section>
    </main>
  );
}
