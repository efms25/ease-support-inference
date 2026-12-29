import type { TriageRunResult } from "../triage/triage.contracts.ts";

export type ModelPrice = { inputPer1M: number, outputPer1M: number}
const PRICES: Record<string, ModelPrice> = {};

export function estimateRunCostUsd(run: TriageRunResult): number | null {
    let total = 0;
    for(const step of run.trace.steps) {
        const price = step.model ? PRICES[step.model] : undefined;
        if (!price || !step.usage) return null;
        total += ((step.usage.inputTokens ?? 0) * price.inputPer1M + (step.usage.outputTokens ?? 0) * price.outputPer1M) / 1_000_000;
    }
    return total;
}