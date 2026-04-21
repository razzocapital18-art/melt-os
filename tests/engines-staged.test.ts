import { describe, expect, it } from 'vitest';
import { stagedEngineAdapter } from '@/lib/engines/staged';

describe('stagedEngineAdapter', () => {
  it('returns deterministic staged payload', async () => {
    const promptText = 'best crm for saas startups';
    const result = await stagedEngineAdapter.run(promptText);

    expect(result.engineKey).toBe('staged');
    expect(result.promptText).toBe(promptText);
    expect(result.rawResponse).toContain(promptText);
  });
});
