'use server';

import { prisma } from '@/lib/db/client';
import { getAuthenticatedUser } from '@/lib/auth/app-user';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { logAuditEvent } from '@/lib/audit/log';

const createWorkspaceFromOnboardingSchema = z.object({
  workspaceName: z.string().min(2).max(120),
  workspaceSlug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  domainHostname: z.string().min(3).max(255),
  domainDisplayName: z.string().min(2).max(120),
});

export type OnboardingActionState = {
  error?: string;
};

export async function createWorkspaceFromOnboarding(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const user = await getAuthenticatedUser();

  if (!user) {
    return { error: 'You need to sign in before creating a workspace.' };
  }

  const parsed = createWorkspaceFromOnboardingSchema.safeParse({
    workspaceName: formData.get('workspaceName'),
    workspaceSlug: formData.get('workspaceSlug'),
    domainHostname: formData.get('domainHostname'),
    domainDisplayName: formData.get('domainDisplayName'),
  });

  if (!parsed.success) {
    return { error: 'Please provide valid workspace and domain details.' };
  }

  const { workspaceName, workspaceSlug, domainHostname, domainDisplayName } = parsed.data;

  const existing = await prisma.workspace.findUnique({ where: { slug: workspaceSlug } });
  if (existing) {
    return { error: 'Workspace slug already exists. Choose another slug.' };
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: workspaceName,
      slug: workspaceSlug,
      memberships: {
        create: {
          userId: user.id,
          role: 'owner',
        },
      },
      domains: {
        create: {
          hostname: domainHostname,
          displayName: domainDisplayName,
        },
      },
    },
  });

  await logAuditEvent({
    workspaceId: workspace.id,
    actorUserId: user.id,
    action: 'create',
    entityType: 'workspace_onboarding',
    entityId: workspace.id,
    metadata: { slug: workspace.slug },
  });

  redirect('/app');
}
