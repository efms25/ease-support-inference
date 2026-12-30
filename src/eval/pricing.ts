import type { TriageRunResult } from "../triage/triage.contracts.ts";

export type ModelPrice = { inputPer1M: number; outputPer1M: number };

const PRICES: Record<string, ModelPrice> = {
  "mimo-v2.6-flash": { inputPer1M: 0.14, outputPer1M: 0.28 },
  "mimo-v2.6-pro": { inputPer1M: 0.435, outputPer1M: 0.87 },
  // faixa <= 272k tokens
  "gpt-6-luna": { inputPer1M: 0.1, outputPer1M: 0.5 },
};

export function estimateRunCostUsd(run: TriageRunResult): number | null {
  let total = 0;
  for (const step of run.trace.steps) {
    const price = step.model ? PRICES[step.model] : undefined;
    if (!price || !step.usage) return null;
    total +=
      ((step.usage.inputTokens ?? 0) * price.inputPer1M +
        (step.usage.outputToken ?? 0) * price.outputPer1M) /
      1_000_000;
  }
  return total;
}