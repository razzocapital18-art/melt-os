'use server';

import { prisma } from '@/lib/db/client';
import { getAuthenticatedUser, ensureWorkspaceMembership } from '@/lib/auth/app-user';
import { inviteMemberSchema, updateMemberRoleSchema } from '@/lib/validation';
import { logAuditEvent } from '@/lib/audit/log';

const ADMIN_ROLES = ['owner', 'admin'] as const;

export async function inviteMemberAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Not authenticated.');

  const payload = inviteMemberSchema.parse({
    workspaceId: formData.get('workspaceId'),
    email: formData.get('email'),
    role: formData.get('role'),
  });

  const membership = await ensureWorkspaceMembership(user.id, payload.workspaceId);
  if (!membership || !ADMIN_ROLES.includes(membership.role)) {
    throw new Error('Only owner/admin can invite members.');
  }

  const invitedUser = await prisma.user.upsert({
    where: { email: payload.email },
    update: {},
    create: { email: payload.email },
  });

  const invitedMembership = await prisma.workspaceMembership.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: payload.workspaceId,
        userId: invitedUser.id,
      },
    },
    update: { role: payload.role },
    create: {
      workspaceId: payload.workspaceId,
      userId: invitedUser.id,
      role: payload.role,
    },
  });

  await logAuditEvent({
    workspaceId: payload.workspaceId,
    actorUserId: user.id,
    action: 'update',
    entityType: 'membership_invite',
    entityId: invitedMembership.id,
    metadata: { invitedEmail: payload.email, role: payload.role },
  });
}

export async function updateMemberRoleAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Not authenticated.');

  const payload = updateMemberRoleSchema.parse({
    workspaceId: formData.get('workspaceId'),
    membershipId: formData.get('membershipId'),
    role: formData.get('role'),
  });

  const membership = await ensureWorkspaceMembership(user.id, payload.workspaceId);
  if (!membership || !ADMIN_ROLES.includes(membership.role)) {
    throw new Error('Only owner/admin can manage roles.');
  }

  const updatedMembership = await prisma.workspaceMembership.update({
    where: { id: payload.membershipId },
    data: { role: payload.role },
  });

  await logAuditEvent({
    workspaceId: payload.workspaceId,
    actorUserId: user.id,
    action: 'update',
    entityType: 'membership_role',
    entityId: updatedMembership.id,
    metadata: { role: payload.role },
  });
}
