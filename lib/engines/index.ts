import { openAiRecommendationAdapter } from '@/lib/engines/openai';
import { stagedEngineAdapter } from '@/lib/engines/staged';
import type { EngineAdapter, EngineAdapterResult } from '@/lib/engines/types';

function getEnabledAdapters(): EngineAdapter[] {
  const adapters: EngineAdapter[] = [];

  if (process.env.OPENAI_API_KEY) {
    adapters.push(openAiRecommendationAdapter);
  }

  const allowStagedFallback = process.env.ENABLE_STAGED_ADAPTER !== 'false';
  if (allowStagedFallback || adapters.length === 0) {
    adapters.push(stagedEngineAdapter);
  }

  return adapters;
}

export async function runRecommendationAdapters(promptText: string): Promise<EngineAdapterResult[]> {
  const adapters = getEnabledAdapters();
  const settled = await Promise.allSettled(adapters.map((adapter) => adapter.run(promptText)));

  const results: EngineAdapterResult[] = [];

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      results.push(result.value);
    }
  }

  if (results.length === 0) {
    throw new Error('All recommendation adapters failed for the scan prompt.');
  }

  return results;
}
