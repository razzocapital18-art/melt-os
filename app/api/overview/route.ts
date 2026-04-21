import { prisma } from '@/lib/db/client';
import { apiOk, handleRouteError } from '@/lib/api/http';
import { listWorkspaceScopedSchema } from '@/lib/validation';
import { NextRequest } from 'next/server';
import { requireWorkspaceAccess } from '@/lib/api/authz';

export async function GET(request: NextRequest) {
  try {
    const query = listWorkspaceScopedSchema.parse({
      workspaceId: request.nextUrl.searchParams.get('workspaceId'),
    });

    const authz = await requireWorkspaceAccess(query.workspaceId);
    if ('error' in authz) {
      return authz.error;
    }

    const [domains, prompts, competitors, scanRuns, latestScore] = await Promise.all([
      prisma.domain.count({ where: { workspaceId: query.workspaceId } }),
      prisma.prompt.count({ where: { workspaceId: query.workspaceId } }),
      prisma.competitor.count({ where: { workspaceId: query.workspaceId } }),
      prisma.scanRun.count({ where: { workspaceId: query.workspaceId } }),
      prisma.recommendationScore.findFirst({
        where: { workspaceId: query.workspaceId },
        orderBy: { measuredAt: 'desc' },
      }),
    ]);

    return apiOk({
      domains,
      prompts,
      competitors,
      scanRuns,
      recommendationScore: latestScore?.score ?? null,
      recommendationShare: latestScore?.recommendationShare ?? null,
      measuredAt: latestScore?.measuredAt ?? null,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
