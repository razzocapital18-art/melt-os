export type EngineAdapterResult = {
  engineKey: string;
  promptText: string;
  rawResponse: string;
};

export type EngineAdapter = {
  key: string;
  run: (promptText: string) => Promise<EngineAdapterResult>;
};
