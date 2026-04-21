'use client';

import { useActionState } from 'react';
import { createWorkspaceFromOnboarding, type OnboardingActionState } from '@/lib/actions/onboarding';

const initialState: OnboardingActionState = {};

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(createWorkspaceFromOnboarding, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="workspaceName">
          Workspace name
        </label>
        <input
          id="workspaceName"
          name="workspaceName"
          required
          className="w-full rounded-lg border border-aurix-border bg-white px-3 py-2 text-sm"
          placeholder="Aurix Growth Team"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="workspaceSlug">
          Workspace slug
        </label>
        <input
          id="workspaceSlug"
          name="workspaceSlug"
          required
          className="w-full rounded-lg border border-aurix-border bg-white px-3 py-2 text-sm"
          placeholder="aurix-growth"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="domainHostname">
          Primary domain
        </label>
        <input
          id="domainHostname"
          name="domainHostname"
          required
          className="w-full rounded-lg border border-aurix-border bg-white px-3 py-2 text-sm"
          placeholder="example.com"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="domainDisplayName">
          Domain display name
        </label>
        <input
          id="domainDisplayName"
          name="domainDisplayName"
          required
          className="w-full rounded-lg border border-aurix-border bg-white px-3 py-2 text-sm"
          placeholder="Example Inc"
        />
      </div>

      {state.error ? <p className="text-sm font-medium text-red-600">{state.error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-aurix-accent px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Creating workspace...' : 'Create workspace'}
      </button>
    </form>
  );
}
