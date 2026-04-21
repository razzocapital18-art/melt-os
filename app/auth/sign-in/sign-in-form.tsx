'use client';

import { useActionState } from 'react';
import { requestMagicLinkAction, type AuthActionState } from '@/lib/actions/auth';

const initialState: AuthActionState = {};

export function SignInForm() {
  const [state, action, pending] = useActionState(requestMagicLinkAction, initialState);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Work email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          className="w-full rounded-lg border border-aurix-border bg-white px-3 py-2 text-sm"
        />
      </div>

      {state.error ? <p className="text-sm font-medium text-red-600">{state.error}</p> : null}
      {state.message ? <p className="text-sm font-medium text-emerald-700">{state.message}</p> : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Sending magic link...' : 'Send magic link'}
      </button>
    </form>
  );
}
