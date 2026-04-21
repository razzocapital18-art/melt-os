import { EmptyState } from '@/components/ui/empty-state';
import { getDefaultWorkspace, listWorkspaceOpportunities } from '@/lib/db/queries';
import { updateOpportunityStatusAction } from '@/lib/actions/opportunity';

const statusStyles: Record<string, string> = {
  open: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
  dismissed: 'bg-rose-100 text-rose-700',
};

export default async function OpportunitiesPage() {
  const workspace = await getDefaultWorkspace();

  if (!workspace) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <EmptyState
          title="No workspace available"
          description="Create or seed a workspace first, then optimization opportunities will appear here."
        />
      </main>
    );
  }

  const opportunities = await listWorkspaceOpportunities(workspace.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Opportunities</h1>
      <p className="mt-2 text-sm text-aurix-muted">Prioritized actions to improve recommendation outcomes.</p>

      {opportunities.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No opportunities yet"
            description="Opportunity generation runs after issue analysis and score computation jobs."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4">
          {opportunities.map((opportunity) => (
            <article key={opportunity.id} className="surface p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">{opportunity.title}</h2>
                  <p className="mt-2 text-sm text-aurix-muted">{opportunity.recommendation}</p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    Priority {opportunity.priorityScore}
                  </span>
                  <div>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[opportunity.status] ?? statusStyles.open}`}
                    >
                      {opportunity.status}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs text-aurix-muted">
                Source issue: {opportunity.issue?.title ?? 'Unlinked system recommendation'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <form action={updateOpportunityStatusAction}>
                  <input type="hidden" name="workspaceId" value={workspace.id} />
                  <input type="hidden" name="opportunityId" value={opportunity.id} />
                  <input type="hidden" name="status" value="in_progress" />
                  <button className="rounded-lg border border-aurix-border px-3 py-1.5 text-xs font-medium" type="submit">
                    Mark in progress
                  </button>
                </form>

                <form action={updateOpportunityStatusAction}>
                  <input type="hidden" name="workspaceId" value={workspace.id} />
                  <input type="hidden" name="opportunityId" value={opportunity.id} />
                  <input type="hidden" name="status" value="completed" />
                  <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white" type="submit">
                    Mark completed
                  </button>
                </form>

                <form action={updateOpportunityStatusAction}>
                  <input type="hidden" name="workspaceId" value={workspace.id} />
                  <input type="hidden" name="opportunityId" value={opportunity.id} />
                  <input type="hidden" name="status" value="dismissed" />
                  <button className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700" type="submit">
                    Dismiss
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
