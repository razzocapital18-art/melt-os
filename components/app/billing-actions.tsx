'use client';

import { useState } from 'react';
import { FeedbackBanner } from '@/components/ui/feedback-banner';

type Props = {
  workspaceId: string;
};

export function BillingActions({ workspaceId }: Props) {
  const [loading, setLoading] = useState<'growth' | 'scale' | 'portal' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isBusy = loading !== null;

  async function startCheckout(planKey: 'growth' | 'scale') {
    setLoading(planKey);
    setError(null);
    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ workspaceId, planKey }),
      });

      const data = await response.json();
      if (!response.ok || !data?.data?.checkoutUrl) {
        throw new Error(data?.error?.message ?? 'Unable to start checkout right now.');
      }

      window.location.href = data.data.checkoutUrl as string;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout right now.');
      setLoading(null);
    }
  }

  async function openPortal() {
    setLoading('portal');
    setError(null);

    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ workspaceId }),
      });

      const data = await response.json();
      if (!response.ok || !data?.data?.portalUrl) {
        throw new Error(data?.error?.message ?? 'Unable to open billing portal.');
      }

      window.location.href = data.data.portalUrl as string;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open billing portal.');
      setLoading(null);
    }
  }

  return (
    <div className="mt-6 rounded-lg border border-aurix-border p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-aurix-muted">Subscription actions</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => startCheckout('growth')}
          disabled={isBusy}
          aria-busy={loading === 'growth'}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading === 'growth' ? 'Starting...' : 'Upgrade to Growth'}
        </button>
        <button
          type="button"
          onClick={() => startCheckout('scale')}
          disabled={isBusy}
          aria-busy={loading === 'scale'}
          className="rounded-lg border border-aurix-border px-3 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading === 'scale' ? 'Starting...' : 'Upgrade to Scale'}
        </button>
        <button
          type="button"
          onClick={openPortal}
          disabled={isBusy}
          aria-busy={loading === 'portal'}
          className="rounded-lg border border-aurix-border px-3 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading === 'portal' ? 'Opening...' : 'Manage billing'}
        </button>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {loading ? 'Processing billing action...' : error ? error : ''}
      </p>
      {error ? <FeedbackBanner tone="error" message={error} /> : null}
    </div>
  );
}
