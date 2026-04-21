import { describe, expect, it } from 'vitest';
import { createWorkspaceSchema, updateOpportunityStatusSchema } from '@/lib/validation';

describe('validation schemas', () => {
  it('validates workspace payload', () => {
    const payload = createWorkspaceSchema.parse({
      name: 'Aurix Team',
      slug: 'aurix-team',
    });

    expect(payload.slug).toBe('aurix-team');
  });

  it('rejects invalid opportunity status', () => {
    const parsed = updateOpportunityStatusSchema.safeParse({
      workspaceId: '00000000-0000-0000-0000-000000000000',
      opportunityId: '00000000-0000-0000-0000-000000000001',
      status: 'invalid',
    });

    expect(parsed.success).toBe(false);
  });
});
