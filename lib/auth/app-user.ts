import { prisma } from '@/lib/db/client';
import { getSupabaseServerClient } from '@/lib/auth/supabase';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string | null;
};

async function getDemoUser(): Promise<AuthUser | null> {
  const demoEmail = process.env.DEMO_USER_EMAIL;
  if (!demoEmail || process.env.NODE_ENV === 'production') {
    return null;
  }

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      fullName: 'Demo User',
    },
  });

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  };
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const hasSupabaseConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!hasSupabaseConfig) {
    return getDemoUser();
  }

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user?.email) {
    return null;
  }

  const user = await prisma.user.upsert({
    where: { email: data.user.email },
    update: {
      fullName: data.user.user_metadata?.full_name ?? null,
    },
    create: {
      email: data.user.email,
      fullName: data.user.user_metadata?.full_name ?? null,
    },
  });

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  };
}

export async function ensureWorkspaceMembership(userId: string, workspaceId: string) {
  return prisma.workspaceMembership.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  });
}
