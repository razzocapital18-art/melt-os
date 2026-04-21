import { beforeEach, describe, expect, it } from 'vitest';
import { __resetRateLimitStoreForTests, checkRateLimit } from '@/lib/api/rate-limit';

describe('rate limiter', () => {
  beforeEach(() => {
    __resetRateLimitStoreForTests();
  });

  it('allows requests under limit and blocks above limit', () => {
    const key = 'test-key';
    const first = checkRateLimit({ key, limit: 2, windowMs: 1000 });
    const second = checkRateLimit({ key, limit: 2, windowMs: 1000 });
    const third = checkRateLimit({ key, limit: 2, windowMs: 1000 });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(third.ok).toBe(false);
    if (!third.ok) {
      expect(third.retryAfterMs).toBeGreaterThan(0);
    }
  });
});
