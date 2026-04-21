'use server';

import { z } from 'zod';
import { getSupabaseServerClient } from '@/lib/auth/supabase';
import { redirect } from 'next/navigation';

const requestMagicLinkSchema = z.object({
  email: z.string().email(),
  redirectTo: z.string().optional(),
});

export type AuthActionState = {
  error?: string;
  message?: string;
};

export async function requestMagicLinkAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = requestMagicLinkSchema.safeParse({
    email: formData.get('email'),
    redirectTo: formData.get('redirectTo')?.toString(),
  });

  if (!parsed.success) {
    return { error: 'Please enter a valid email address.' };
  }

  const { email, redirectTo } = parsed.data;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      error: 'Supabase auth is not configured in this environment.',
    };
  }

  const supabase = await getSupabaseServerClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo || process.env.NEXT_PUBLIC_APP_URL,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { message: 'Check your email for a magic link to sign in.' };
}

export async function signOutAction() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect('/auth/sign-in');
  }

  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();

  redirect('/auth/sign-in');
}
