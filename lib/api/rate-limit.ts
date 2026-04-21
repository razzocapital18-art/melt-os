import { NextRequest } from 'next/server';

type Bucket = {
  count: number;
  resetAt: number;
};

const globalStore = globalThis as unknown as {
  aurixRateLimitStore?: Map<string, Bucket>;
};

const store = globalStore.aurixRateLimitStore ?? new Map<string, Bucket>();
if (!globalStore.aurixRateLimitStore) {
  globalStore.aurixRateLimitStore = store;
}

export function getRequesterKey(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
  return ip;
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}) {
  const now = Date.now();
  const existing = store.get(params.key);

  if (!existing || existing.resetAt <= now) {
    store.set(params.key, {
      count: 1,
      resetAt: now + params.windowMs,
    });

    return { ok: true as const, remaining: params.limit - 1 };
  }

  if (existing.count >= params.limit) {
    return { ok: false as const, retryAfterMs: existing.resetAt - now };
  }

  existing.count += 1;
  store.set(params.key, existing);

  return { ok: true as const, remaining: params.limit - existing.count };
}

export function __resetRateLimitStoreForTests() {
  store.clear();
}
