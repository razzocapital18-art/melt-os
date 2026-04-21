import { EmptyState } from '@/components/ui/empty-state';
import { getDefaultWorkspace, listWorkspaceCompetitors } from '@/lib/db/queries';

export default async function CompetitorsPage() {
  const workspace = await getDefaultWorkspace();

  if (!workspace) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <EmptyState
          title="No workspace available"
          description="Create or seed a workspace first, then competitors will appear here."
        />
      </main>
    );
  }

  const competitors = await listWorkspaceCompetitors(workspace.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Competitor Intelligence</h1>
      <p className="mt-2 text-sm text-aurix-muted">Track who owns recommendation share for your category prompts.</p>

      {competitors.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No competitors yet" description="Add competitors to compare recommendation outcomes." />
        </div>
      ) : (
        <section className="surface mt-8 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-aurix-border bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Domain</th>
                <th className="px-4 py-3 font-medium">Added</th>
              </tr>
            </thead>
            <tbody>
              {competitors.map((competitor) => (
                <tr key={competitor.id} className="border-b border-aurix-border/70 last:border-0">
                  <td className="px-4 py-3">{competitor.name}</td>
                  <td className="px-4 py-3">{competitor.domain}</td>
                  <td className="px-4 py-3">{new Date(competitor.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
