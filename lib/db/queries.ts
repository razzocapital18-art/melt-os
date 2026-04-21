import { prisma } from '@/lib/db/client';
import { getAuthenticatedUser } from '@/lib/auth/app-user';
import { getWorkspaceBillingState, getWorkspaceInvoices } from '@/lib/billing/service';

export async function getWorkspacesForUser() {
  const user = await getAuthenticatedUser();
  if (!user) return [];

  const memberships = await prisma.workspaceMembership.findMany({
    where: { userId: user.id },
    include: {
      workspace: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  return memberships.map((membership) => membership.workspace);
}

export async function getDefaultWorkspace() {
  const workspaces = await getWorkspacesForUser();
  return workspaces[0] ?? null;
}

export async function getOverviewStats(workspaceId: string) {
  const [domains, prompts, competitors, scanRuns, openIssues, topOpportunity, latestScore] = await Promise.all([
    prisma.domain.count({ where: { workspaceId } }),
    prisma.prompt.count({ where: { workspaceId } }),
    prisma.competitor.count({ where: { workspaceId } }),
    prisma.scanRun.count({ where: { workspaceId } }),
    prisma.issue.count({ where: { workspaceId, status: 'open' } }),
    prisma.opportunity.findFirst({ where: { workspaceId }, orderBy: { priorityScore: 'desc' } }),
    prisma.recommendationScore.findFirst({ where: { workspaceId }, orderBy: { measuredAt: 'desc' } }),
  ]);

  return {
    domains,
    prompts,
    competitors,
    scanRuns,
    openIssues,
    topOpportunity,
    latestScore,
  };
}

export async function getBillingForDefaultWorkspace() {
  const workspace = await getDefaultWorkspace();
  if (!workspace) return null;

  const billing = await getWorkspaceBillingState(workspace.id);
  const invoices = await getWorkspaceInvoices(workspace.id);

  return {
    workspace,
    invoices,
    ...billing,
  };
}

export async function getReportsForDefaultWorkspace() {
  const workspace = await getDefaultWorkspace();
  if (!workspace) return null;

  const [recentScanRuns, recentAuditEvents, scoreTrend] = await Promise.all([
    prisma.scanRun.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: 'desc' },
      take: 15,
      include: { domain: true },
    }),
    prisma.auditEvent.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.recommendationScore.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { measuredAt: 'desc' },
      take: 20,
    }),
  ]);

  return {
    workspace,
    recentScanRuns,
    recentAuditEvents,
    scoreTrend,
  };
}

export async function listWorkspacePrompts(workspaceId: string) {
  return prisma.prompt.findMany({
    where: { workspaceId },
    orderBy: [{ commercialValue: 'desc' }, { createdAt: 'desc' }],
    take: 200,
  });
}

export async function listWorkspaceCompetitors(workspaceId: string) {
  return prisma.competitor.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function listWorkspaceOpportunities(workspaceId: string) {
  return prisma.opportunity.findMany({
    where: { workspaceId },
    include: { issue: true },
    orderBy: { priorityScore: 'desc' },
    take: 100,
  });
}


export async function getTeamForDefaultWorkspace() {
  const workspace = await getDefaultWorkspace();
  if (!workspace) return null;

  const memberships = await prisma.workspaceMembership.findMany({
    where: { workspaceId: workspace.id },
    include: { user: true },
    orderBy: { createdAt: 'asc' },
  });

  return { workspace, memberships };
}
