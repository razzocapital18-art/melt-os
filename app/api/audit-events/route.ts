import { NextRequest } from 'next/server';
import { apiOk, handleRouteError } from '@/lib/api/http';
import { requireWorkspaceAccess } from '@/lib/api/authz';
import { listWorkspaceScopedSchema, paginationQuerySchema } from '@/lib/validation';
import { prisma } from '@/lib/db/client';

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

    const events = await prisma.auditEvent.findMany({
      where: { workspaceId: scoped.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: paging.limit,
      skip: paging.offset,
    });

    return apiOk(events);
  } catch (error) {
    return handleRouteError(error);
  }
}
