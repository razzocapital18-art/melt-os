import Link from 'next/link';
import { BarChart3, Crosshair, Lightbulb, Settings, Swords, FileStack, Sparkles, ShieldCheck } from 'lucide-react';
import { getWorkspacesForUser } from '@/lib/db/queries';
import { SidebarNav } from '@/components/app/sidebar-nav';

const navItems = [
  { href: '/app', label: 'Overview', icon: BarChart3 },
  { href: '/app/prompts', label: 'Prompts', icon: Crosshair },
  { href: '/app/competitors', label: 'Competitors', icon: Swords },
  { href: '/app/opportunities', label: 'Opportunities', icon: Lightbulb },
  { href: '/app/reports', label: 'Reports', icon: FileStack },
  { href: '/app/status', label: 'Status', icon: ShieldCheck },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

export async function AppSidebar() {
  const workspaces = await getWorkspacesForUser();

  return (
    <aside className="hidden w-72 shrink-0 border-r border-aurix-border bg-white/80 px-4 py-6 backdrop-blur md:block">
      <div className="mb-8 px-2">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-aurix-muted">Aurix</p>
        <p className="mt-2 text-sm text-aurix-muted">AI Recommendation OS</p>
      </div>

      <div className="mb-6 space-y-2 px-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-aurix-muted">Workspaces</p>
          <Link href="/app/onboarding" className="text-xs font-medium text-slate-600 hover:text-slate-900">
            New
          </Link>
        </div>

        {workspaces.length === 0 ? (
          <Link href="/app/onboarding" className="flex items-center gap-2 rounded-lg border border-dashed border-aurix-border px-3 py-2 text-sm">
            <Sparkles className="h-4 w-4" />
            Create workspace
          </Link>
        ) : (
          <ul className="space-y-1">
            {workspaces.map((workspace) => (
              <li key={workspace.id} className="rounded-lg border border-aurix-border/70 bg-white px-3 py-2 text-sm shadow-sm">
                <p className="font-medium text-slate-900">{workspace.name}</p>
                <p className="text-xs text-aurix-muted">{workspace.slug}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <SidebarNav items={navItems} />
    </aside>
  );
}
