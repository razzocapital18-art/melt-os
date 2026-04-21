'use server';

import { prisma } from '@/lib/db/client';
import { getAuthenticatedUser, ensureWorkspaceMembership } from '@/lib/auth/app-user';
import { z } from 'zod';
import { logAuditEvent } from '@/lib/audit/log';

const updateOpportunitySchema = z.object({
  workspaceId: z.string().uuid(),
  opportunityId: z.string().uuid(),
  status: z.enum(['open', 'in_progress', 'completed', 'dismissed']),
});

export async function updateOpportunityStatusAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error('Not authenticated.');
  }

  const parsed = updateOpportunitySchema.parse({
    workspaceId: formData.get('workspaceId'),
    opportunityId: formData.get('opportunityId'),
    status: formData.get('status'),
  });

  const membership = await ensureWorkspaceMembership(user.id, parsed.workspaceId);
  if (!membership) {
    throw new Error('Workspace access denied.');
  }

  if (membership.role === 'viewer') {
    throw new Error('Insufficient permissions. Viewer role is read-only.');
  }

  const opportunity = await prisma.opportunity.update({
    where: { id: parsed.opportunityId },
    data: {
      status: parsed.status,
      completedAt: parsed.status === 'completed' ? new Date() : null,
    },
  });

  await logAuditEvent({
    workspaceId: parsed.workspaceId,
    actorUserId: user.id,
    action: 'update',
    entityType: 'opportunity',
    entityId: opportunity.id,
    metadata: { status: parsed.status },
  });
}
