import type { EngineAdapter } from '@/lib/engines/types';

export const stagedEngineAdapter: EngineAdapter = {
  key: 'staged',
  async run(promptText: string) {
    return {
      engineKey: 'staged',
      promptText,
      rawResponse: `Staged response payload for prompt "${promptText}". Replace with live adapter output.`,
    };
  },
};
