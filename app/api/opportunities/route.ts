import { NextRequest } from 'next/server';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { WORKSPACE_WRITE_ROLES, requireWorkspaceAccess } from '@/lib/api/authz';
import { listWorkspaceScopedSchema, paginationQuerySchema, updateOpportunityStatusSchema } from '@/lib/validation';
import { prisma } from '@/lib/db/client';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';
import { logAuditEvent } from '@/lib/audit/log';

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

    const opportunities = await prisma.opportunity.findMany({
      where: { workspaceId: scoped.workspaceId },
      include: { issue: true },
      orderBy: [{ priorityScore: 'desc' }, { createdAt: 'desc' }],
      take: paging.limit,
      skip: paging.offset,
    });

    return apiOk(opportunities);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `opportunity-patch::${getRequesterKey(request)}`, limit: 60, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = updateOpportunityStatusSchema.parse(await request.json());
    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_WRITE_ROLES);
    if ('error' in authz) return authz.error;

    const opportunity = await prisma.opportunity.update({
      where: { id: payload.opportunityId },
      data: {
        status: payload.status,
        completedAt: payload.status === 'completed' ? new Date() : null,
      },
    });

    await logAuditEvent({
      workspaceId: payload.workspaceId,
      actorUserId: authz.user.id,
      action: 'update',
      entityType: 'opportunity',
      entityId: opportunity.id,
      metadata: { status: payload.status },
    });

    return apiOk(opportunity);
  } catch (error) {
    return handleRouteError(error);
  }
}
