import { ReactNode } from 'react';
import { AppSidebar } from '@/components/app/sidebar';
import { signOutAction } from '@/lib/actions/auth';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-aurix-bg md:flex">
      <AppSidebar />
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end border-b border-aurix-border bg-white/70 px-6 py-3">
          <form action={signOutAction}>
            <button type="submit" className="rounded-lg border border-aurix-border px-3 py-1.5 text-xs font-medium">
              Sign out
            </button>
          </form>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
