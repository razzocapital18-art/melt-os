import { EmptyState } from '@/components/ui/empty-state';
import { FeedbackBanner } from '@/components/ui/feedback-banner';
import { getBillingForDefaultWorkspace, getTeamForDefaultWorkspace } from '@/lib/db/queries';
import { inviteMemberAction, updateMemberRoleAction } from '@/lib/actions/team';
import { BillingActions } from '@/components/app/billing-actions';

type SettingsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const billing = await getBillingForDefaultWorkspace();
  const team = await getTeamForDefaultWorkspace();
  const params = searchParams ? await searchParams : {};
  const checkoutState = typeof params.checkout === 'string' ? params.checkout : null;

  if (!billing || !team) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-aurix-muted">Workspace, team, and billing controls.</p>
        <div className="mt-8">
          <EmptyState
            title="No workspace available"
            description="Create a workspace in onboarding first to configure billing and team settings."
          />
        </div>
      </main>
    );
  }

  const status = billing.subscription?.status ?? 'trialing';

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="mt-2 text-sm text-aurix-muted">Workspace, team, and billing controls.</p>

      <section className="surface mt-8 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-aurix-muted">Billing</p>
        <h2 className="mt-2 text-xl font-semibold">{billing.plan.label} plan</h2>
        <p className="mt-1 text-sm text-aurix-muted">Status: {status}</p>
        {checkoutState === 'success' ? (
          <FeedbackBanner
            tone="success"
            message="Checkout completed successfully. Subscription status will update after webhook processing."
          />
        ) : null}
        {checkoutState === 'canceled' ? (
          <FeedbackBanner tone="warning" message="Checkout was canceled. You can retry upgrade at any time." />
        ) : null}

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-aurix-border p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Domain limit</p>
            <p className="mt-2 text-lg font-semibold">{billing.limits.domains}</p>
          </div>
          <div className="rounded-lg border border-aurix-border p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Seat limit</p>
            <p className="mt-2 text-lg font-semibold">{billing.limits.seats}</p>
          </div>
          <div className="rounded-lg border border-aurix-border p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-aurix-muted">Monthly scan limit</p>
            <p className="mt-2 text-lg font-semibold">{billing.limits.monthlyScans.toLocaleString()}</p>
          </div>
        </div>

        <BillingActions workspaceId={billing.workspace.id} />

        <div className="mt-6 overflow-hidden rounded-lg border border-aurix-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium">Invoice</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Issued</th>
                <th className="px-4 py-3 font-medium">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {billing.invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-aurix-muted">
                    No invoices yet.
                  </td>
                </tr>
              ) : (
                billing.invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-t border-aurix-border">
                    <td className="px-4 py-3 font-medium">{invoice.id}</td>
                    <td className="px-4 py-3 capitalize">{invoice.status}</td>
                    <td className="px-4 py-3">
                      {(invoice.amountPaid / 100).toLocaleString(undefined, {
                        style: 'currency',
                        currency: invoice.currency.toUpperCase(),
                      })}
                    </td>
                    <td className="px-4 py-3">{new Date(invoice.created * 1000).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {invoice.hostedInvoiceUrl ? (
                        <a href={invoice.hostedInvoiceUrl} className="text-slate-700 underline" target="_blank" rel="noreferrer">
                          View
                        </a>
                      ) : (
                        <span className="text-aurix-muted">Unavailable</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface mt-8 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-aurix-muted">Team</p>
            <h2 className="mt-2 text-xl font-semibold">Workspace members</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {team.memberships.length} member{team.memberships.length === 1 ? '' : 's'}
          </span>
        </div>

        <form action={inviteMemberAction} className="mt-6 grid gap-3 rounded-lg border border-aurix-border p-4 md:grid-cols-4">
          <input type="hidden" name="workspaceId" value={team.workspace.id} />
          <input
            type="email"
            name="email"
            required
            placeholder="teammate@company.com"
            className="rounded-lg border border-aurix-border px-3 py-2 text-sm md:col-span-2"
          />
          <select name="role" className="rounded-lg border border-aurix-border px-3 py-2 text-sm" defaultValue="member">
            <option value="admin">Admin</option>
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </select>
          <button className="rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white" type="submit">
            Invite member
          </button>
        </form>

        <div className="mt-6 overflow-hidden rounded-lg border border-aurix-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Update role</th>
              </tr>
            </thead>
            <tbody>
              {team.memberships.map((member) => (
                <tr key={member.id} className="border-t border-aurix-border">
                  <td className="px-4 py-3">{member.user.email}</td>
                  <td className="px-4 py-3 capitalize">{member.role}</td>
                  <td className="px-4 py-3">{new Date(member.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <form action={updateMemberRoleAction} className="flex items-center gap-2">
                      <input type="hidden" name="workspaceId" value={team.workspace.id} />
                      <input type="hidden" name="membershipId" value={member.id} />
                      <select name="role" defaultValue={member.role} className="rounded-md border border-aurix-border px-2 py-1 text-xs">
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button type="submit" className="rounded-md border border-aurix-border px-2 py-1 text-xs font-medium">
                        Save
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
