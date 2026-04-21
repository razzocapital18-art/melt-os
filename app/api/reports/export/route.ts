import { NextRequest } from 'next/server';
import { apiOk, handleRouteError } from '@/lib/api/http';
import { requireWorkspaceAccess } from '@/lib/api/authz';
import { listWorkspaceScopedSchema } from '@/lib/validation';
import { prisma } from '@/lib/db/client';

export async function GET(request: NextRequest) {
  try {
    const scoped = listWorkspaceScopedSchema.parse({
      workspaceId: request.nextUrl.searchParams.get('workspaceId'),
    });

    const authz = await requireWorkspaceAccess(scoped.workspaceId);
    if ('error' in authz) return authz.error;

    const [scores, scanRuns, opportunities] = await Promise.all([
      prisma.recommendationScore.findMany({
        where: { workspaceId: scoped.workspaceId },
        orderBy: { measuredAt: 'desc' },
        take: 100,
      }),
      prisma.scanRun.findMany({
        where: { workspaceId: scoped.workspaceId },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.opportunity.findMany({
        where: { workspaceId: scoped.workspaceId },
        orderBy: { priorityScore: 'desc' },
        take: 100,
      }),
    ]);

    return apiOk({
      exportedAt: new Date().toISOString(),
      workspaceId: scoped.workspaceId,
      scores,
      scanRuns,
      opportunities,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
