import { describe, expect, it } from 'vitest';
import { getPlanDefinition, PLAN_DEFINITIONS } from '@/lib/billing/plans';

describe('billing plan definitions', () => {
  it('returns a known plan by key', () => {
    const plan = getPlanDefinition('growth');
    expect(plan.key).toBe('growth');
    expect(plan.domainLimit).toBeGreaterThan(PLAN_DEFINITIONS.free.domainLimit);
  });

  it('falls back to free plan for unknown key', () => {
    const plan = getPlanDefinition('unknown');
    expect(plan.key).toBe('free');
  });
});
