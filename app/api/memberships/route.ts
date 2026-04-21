import { NextRequest } from 'next/server';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { WORKSPACE_BILLING_ROLES, requireWorkspaceAccess } from '@/lib/api/authz';
import { inviteMemberSchema, listWorkspaceScopedSchema, updateMemberRoleSchema } from '@/lib/validation';
import { prisma } from '@/lib/db/client';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';
import { logAuditEvent } from '@/lib/audit/log';

export async function GET(request: NextRequest) {
  try {
    const scoped = listWorkspaceScopedSchema.parse({
      workspaceId: request.nextUrl.searchParams.get('workspaceId'),
    });

    const authz = await requireWorkspaceAccess(scoped.workspaceId);
    if ('error' in authz) return authz.error;

    const memberships = await prisma.workspaceMembership.findMany({
      where: { workspaceId: scoped.workspaceId },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });

    return apiOk(memberships);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `membership-post::${getRequesterKey(request)}`, limit: 30, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = inviteMemberSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_BILLING_ROLES);
    if ('error' in authz) return authz.error;

    const user = await prisma.user.upsert({
      where: { email: payload.email },
      update: {},
      create: { email: payload.email },
    });

    const membership = await prisma.workspaceMembership.upsert({
      where: {
        workspaceId_userId: {
          workspaceId: payload.workspaceId,
          userId: user.id,
        },
      },
      update: { role: payload.role },
      create: {
        workspaceId: payload.workspaceId,
        userId: user.id,
        role: payload.role,
      },
      include: { user: true },
    });

    await logAuditEvent({
      workspaceId: payload.workspaceId,
      actorUserId: authz.user.id,
      action: 'update',
      entityType: 'membership',
      entityId: membership.id,
      metadata: { invitedEmail: payload.email, role: payload.role },
    });

    return apiOk(membership, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `membership-patch::${getRequesterKey(request)}`, limit: 30, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = updateMemberRoleSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_BILLING_ROLES);
    if ('error' in authz) return authz.error;

    const membership = await prisma.workspaceMembership.update({
      where: { id: payload.membershipId },
      data: { role: payload.role },
      include: { user: true },
    });

    await logAuditEvent({
      workspaceId: payload.workspaceId,
      actorUserId: authz.user.id,
      action: 'update',
      entityType: 'membership_role',
      entityId: membership.id,
      metadata: { role: payload.role },
    });

    return apiOk(membership);
  } catch (error) {
    return handleRouteError(error);
  }
}
