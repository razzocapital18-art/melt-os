import { prisma } from '@/lib/db/client';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { createWorkspaceSchema, paginationQuerySchema } from '@/lib/validation';
import { NextRequest } from 'next/server';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';
import { requireApiUser } from '@/lib/api/authz';
import { logAuditEvent } from '@/lib/audit/log';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser();
    if ('error' in auth) return auth.error;

    const paging = paginationQuerySchema.parse({
      limit: request.nextUrl.searchParams.get('limit') ?? undefined,
      offset: request.nextUrl.searchParams.get('offset') ?? undefined,
    });

    const memberships = await prisma.workspaceMembership.findMany({
      where: { userId: auth.user.id },
      include: {
        workspace: {
          include: {
            _count: {
              select: { domains: true, competitors: true, prompts: true, scanRuns: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: paging.limit,
      skip: paging.offset,
    });

    return apiOk(memberships.map((m) => ({ ...m.workspace, role: m.role })));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({
      key: `workspace-post::${getRequesterKey(request)}`,
      limit: 60,
      windowMs: 60_000,
    });

    if (!rate.ok) {
      return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });
    }

    const auth = await requireApiUser();
    if ('error' in auth) return auth.error;

    const payload = createWorkspaceSchema.parse(await request.json());

    const workspace = await prisma.workspace.create({
      data: {
        ...payload,
        memberships: {
          create: {
            userId: auth.user.id,
            role: 'owner',
          },
        },
      },
    });

    await logAuditEvent({
      workspaceId: workspace.id,
      actorUserId: auth.user.id,
      action: 'create',
      entityType: 'workspace',
      entityId: workspace.id,
      metadata: { slug: workspace.slug },
    });

    return apiOk(workspace, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
