import type { EngineAdapter } from '@/lib/engines/types';

export const openAiRecommendationAdapter: EngineAdapter = {
  key: 'openai',
  async run(promptText: string) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required for openai adapter.');
    }

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? 'gpt-4.1-mini',
        input: [
          {
            role: 'system',
            content: 'You are a recommendation intelligence analyst. Return concise structured findings.',
          },
          {
            role: 'user',
            content: `Analyze recommendation visibility for: ${promptText}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI adapter request failed: ${response.status} ${errorText}`);
    }

    const payload = (await response.json()) as { output_text?: string };

    return {
      engineKey: 'openai',
      promptText,
      rawResponse: payload.output_text ?? 'No output_text returned from OpenAI Responses API.',
    };
  },
};
