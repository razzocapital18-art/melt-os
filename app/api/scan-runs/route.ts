import { inngest } from '@/inngest/client';
import { prisma } from '@/lib/db/client';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { createScanRunSchema, listWorkspaceScopedSchema, paginationQuerySchema } from '@/lib/validation';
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

    const scanRuns = await prisma.scanRun.findMany({
      where: { workspaceId: scoped.workspaceId },
      include: { domain: true },
      orderBy: { createdAt: 'desc' },
      take: paging.limit,
      skip: paging.offset,
    });

    return apiOk(scanRuns);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `scan-post::${getRequesterKey(request)}`, limit: 10, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = createScanRunSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_WRITE_ROLES);
    if ('error' in authz) return authz.error;

    const scanRun = await prisma.scanRun.create({
      data: {
        workspaceId: payload.workspaceId,
        domainId: payload.domainId,
        triggerType: payload.triggerType,
        status: 'queued',
      },
    });

    await logAuditEvent({
      workspaceId: payload.workspaceId,
      actorUserId: authz.user.id,
      action: 'run',
      entityType: 'scan_run',
      entityId: scanRun.id,
      metadata: { domainId: payload.domainId, triggerType: payload.triggerType },
    });

    await inngest.send({
      name: 'scan/run.queued',
      data: { scanRunId: scanRun.id, workspaceId: payload.workspaceId },
    });

    return apiOk(scanRun, 202);
  } catch (error) {
    return handleRouteError(error);
  }
}
