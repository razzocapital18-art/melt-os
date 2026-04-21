import { prisma } from '@/lib/db/client';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { createCompetitorSchema, listWorkspaceScopedSchema, paginationQuerySchema } from '@/lib/validation';
import { NextRequest } from 'next/server';
import { WORKSPACE_WRITE_ROLES, requireWorkspaceAccess } from '@/lib/api/authz';
import { logAuditEvent } from '@/lib/audit/log';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const scoped = listWorkspaceScopedSchema.parse({
      workspaceId: request.nextUrl.searchParams.get('workspaceId'),
    });
    const paging = paginationQuerySchema.parse({
      limit: request.nextUrl.searchParams.get('limit') ?? undefined,
      offset: request.nextUrl.searchParams.get('offset') ?? undefined,
    });

    const authz = await requireWorkspaceAccess(scoped.workspaceId);
    if ('error' in authz) return authz.error;

    const competitors = await prisma.competitor.findMany({
      where: { workspaceId: scoped.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: paging.limit,
      skip: paging.offset,
    });

    return apiOk(competitors);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `competitor-post::${getRequesterKey(request)}`, limit: 60, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = createCompetitorSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_WRITE_ROLES);
    if ('error' in authz) return authz.error;

    const competitor = await prisma.competitor.create({ data: payload });

    await logAuditEvent({
      workspaceId: payload.workspaceId,
      actorUserId: authz.user.id,
      action: 'create',
      entityType: 'competitor',
      entityId: competitor.id,
      metadata: { domain: competitor.domain },
    });

    return apiOk(competitor, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
