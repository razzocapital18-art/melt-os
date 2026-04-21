import { apiError } from '@/lib/api/http';
import { ensureWorkspaceMembership, getAuthenticatedUser } from '@/lib/auth/app-user';
import type { WorkspaceRole } from '@prisma/client';

export async function requireApiUser() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: apiError('unauthorized', 'Authentication required.', 401) } as const;
  }

  return { user } as const;
}

export async function requireWorkspaceAccess(workspaceId: string, allowedRoles?: WorkspaceRole[]) {
  const auth = await requireApiUser();
  if ('error' in auth) {
    return auth;
  }

  const membership = await ensureWorkspaceMembership(auth.user.id, workspaceId);
  if (!membership) {
    return { error: apiError('forbidden', 'Workspace access denied.', 403) } as const;
  }

  if (allowedRoles && !allowedRoles.includes(membership.role)) {
    return {
      error: apiError('forbidden', `Insufficient permissions. Required roles: ${allowedRoles.join(', ')}.`, 403),
    } as const;
  }

  return { user: auth.user, membership } as const;
}

export const WORKSPACE_WRITE_ROLES: WorkspaceRole[] = ['owner', 'admin', 'member'];
export const WORKSPACE_BILLING_ROLES: WorkspaceRole[] = ['owner', 'admin'];
