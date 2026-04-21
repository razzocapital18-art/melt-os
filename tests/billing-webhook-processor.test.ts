import { describe, expect, it } from 'vitest';
import { toSubscriptionStatus } from '@/lib/billing/webhook-processor';

describe('toSubscriptionStatus', () => {
  it('maps active-like statuses', () => {
    expect(toSubscriptionStatus('active')).toBe('active');
    expect(toSubscriptionStatus('trialing')).toBe('trialing');
  });

  it('maps incomplete statuses', () => {
    expect(toSubscriptionStatus('incomplete')).toBe('incomplete');
    expect(toSubscriptionStatus('incomplete_expired')).toBe('incomplete');
  });

  it('maps delinquent statuses', () => {
    expect(toSubscriptionStatus('past_due')).toBe('past_due');
    expect(toSubscriptionStatus('unpaid')).toBe('past_due');
  });

  it('maps terminal statuses to canceled', () => {
    expect(toSubscriptionStatus('canceled')).toBe('canceled');
    expect(toSubscriptionStatus('paused')).toBe('canceled');
  });
});
