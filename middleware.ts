import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith('/app')) {
    return NextResponse.next();
  }

  const isDevFallbackEnabled =
    process.env.NODE_ENV !== 'production' &&
    Boolean(process.env.DEMO_USER_EMAIL) &&
    (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (isDevFallbackEnabled) {
    return NextResponse.next();
  }

  const hasSession =
    request.cookies.has('sb-access-token') ||
    request.cookies.has('sb:token') ||
    request.cookies.has('supabase-auth-token');

  if (!hasSession) {
    const signInUrl = new URL('/auth/sign-in', request.url);
    signInUrl.searchParams.set('redirectTo', request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
