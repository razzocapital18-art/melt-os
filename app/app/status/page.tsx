import Link from 'next/link';
import { getDefaultWorkspace, getOverviewStats } from '@/lib/db/queries';
import { getRuntimeMode } from '@/lib/runtime-mode';

function Item({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  return (
    <li className="flex items-start justify-between gap-4 rounded-lg border border-aurix-border px-4 py-3 text-sm">
      <div>
        <p className="font-medium text-slate-900">{label}</p>
        <p className="mt-1 text-xs text-aurix-muted">{detail}</p>
      </div>
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
        {ok ? 'Ready' : 'Needs setup'}
      </span>
    </li>
  );
}

type ChecklistItem = {
  label: string;
  complete: boolean;
  description: string;
  href: string;
  cta: string;
};

export default async function StatusPage() {
  const workspace = await getDefaultWorkspace();
  const mode = getRuntimeMode();
  const stats = workspace ? await getOverviewStats(workspace.id) : null;
  const checklist: ChecklistItem[] = [
    {
      label: 'Production authentication',
      complete: mode.readyForProductionAuth,
      description: 'Configure Supabase auth providers and keys to allow secure customer login.',
      href: '/app/settings',
      cta: 'Open settings',
    },
    {
      label: 'Billing checkout and portal',
      complete: mode.readyForProductionBilling,
      description: 'Add Stripe secret keys and webhook configuration for subscriptions and self-serve billing.',
      href: '/app/settings',
      cta: 'Configure billing',
    },
    {
      label: 'At least one prompt configured',
      complete: (stats?.prompts ?? 0) > 0,
      description: 'Create the first tracked prompt so scan jobs can generate recommendation intelligence.',
      href: '/app/prompts',
      cta: 'Add prompts',
    },
    {
      label: 'First scan executed',
      complete: (stats?.scanRuns ?? 0) > 0,
      description: 'Run the first scan to collect ranking and issue snapshots.',
      href: '/app',
      cta: 'Go to overview',
    },
  ];
  const completed = checklist.filter((item) => item.complete).length;
  const progress = Math.round((completed / checklist.length) * 100);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Production Readiness</h1>
      <p className="mt-2 text-sm text-aurix-muted">
        Live status of the current deployment environment and core Aurix operating loop capabilities.
      </p>

      <section className="surface mt-8 p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-aurix-muted">Launch checklist</h2>
            <p className="mt-2 text-sm text-slate-700">
              {completed} of {checklist.length} critical steps complete
            </p>
          </div>
          <p className="text-2xl font-semibold text-slate-900">{progress}%</p>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-slate-900 transition-all" style={{ width: `${progress}%` }} />
        </div>
        <ul className="mt-5 space-y-3">
          {checklist.map((item) => (
            <li key={item.label} className="rounded-lg border border-aurix-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <p className="mt-1 text-xs text-aurix-muted">{item.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.complete ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.complete ? 'Complete' : 'Pending'}
                  </span>
                  <Link href={item.href} className="rounded-lg border border-aurix-border px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    {item.cta}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface mt-8 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-aurix-muted">Environment</h2>
        <ul className="mt-4 space-y-3">
          <Item label="Authentication" ok={mode.readyForProductionAuth} detail="Supabase auth must be configured for production customer access." />
          <Item
            label="Billing core"
            ok={mode.hasStripeSecret}
            detail="Stripe secret key must be configured for paid plan checkout and customer portal."
          />
          <Item
            label="Billing webhooks"
            ok={mode.hasStripeWebhook}
            detail="Stripe webhook secret must be configured so subscription state is synced back into Aurix."
          />
          <Item
            label="Billing price IDs"
            ok={mode.hasStripePrices}
            detail="Growth and Scale Stripe price IDs are required for plan-specific checkout."
          />
          <Item label="Development fallback" ok={!mode.hasDemoFallback} detail="Demo fallback should be disabled in real customer environments." />
        </ul>
      </section>

      <section className="surface mt-8 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-aurix-muted">Workspace signal</h2>
        {stats ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-aurix-border p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Prompts</p>
              <p className="mt-2 text-xl font-semibold">{stats.prompts}</p>
            </div>
            <div className="rounded-lg border border-aurix-border p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Scan runs</p>
              <p className="mt-2 text-xl font-semibold">{stats.scanRuns}</p>
            </div>
            <div className="rounded-lg border border-aurix-border p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Open issues</p>
              <p className="mt-2 text-xl font-semibold">{stats.openIssues}</p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-aurix-muted">No workspace found. Complete onboarding to evaluate product readiness.</p>
        )}
      </section>
    </main>
  );
}
