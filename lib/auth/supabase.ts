import { createBrowserClient, createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

function getConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase config. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return { url, key };
}

export function getSupabaseBrowserClient() {
  const { url, key } = getConfig();
  return createBrowserClient(url, key);
}

export async function getSupabaseServerClient() {
  const cookieStore = await cookies();
  const { url, key } = getConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });
}
