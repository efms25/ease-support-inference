import type { CaseScore } from "./scorer.ts";
import { join } from "path";
import { mkdirSync, writeFileSync } from "node:fs";

const rate = (values: Array<boolean | undefined>): number | null => {
    const present = values.filter((v): v is boolean => v !== undefined);
    return present.length === 0 ? null : present.filter(Boolean).length / present.length;
}

const percentile = (values: number[], p: number): number | null => {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a,b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[idx] ?? null;
}

export function summarize(scores: CaseScore[]) {
    const costs = scores.map((s) => s.costUsd).filter((c): c is number => c !== null);
    const priorityErrors = scores.map((s) => s.priorityAbsError).filter((e): e is number => e !== null);

    return {
        cases: scores.length,
        validRate: rate(scores.map((s) => s.valid)),
        providerErrorRate: rate(scores.map((s) => (s.providerError ? false : true))),
        requestTypeAccuracy: rate(scores.map((s) => s.checks.requestType)),
        referenceIdAccuracy: rate(scores.map((s) => s.checks.referenceId)),
        clientRefAccuracy: rate(scores.map((s) => s.checks.clientRef)),
        toneAccuracy: rate(scores.map((s) => s.checks.conversationalTone)),
        humanInterventionAccuracy: rate(scores.map((s) => s.checks.humanInterventionRequired)),
        priorityWithinToleranceRate: rate(scores.map((s) => s.checks.priorityWithinTolerance)),
        priorityMAE: priorityErrors.length ? priorityErrors.reduce((a, b) => a + b, 0) / priorityErrors.length : null,
        requiredToolsRate: rate(scores.map((s) => s.checks.toolsOk)),
        forbiddenToolsRate: rate(scores.map((s) => s.checks.noForbiddenTools)),
        loopExhaustedRate: rate(scores.map((s) => s.loopExhausted)),
        escalationFallbackRate: rate(scores.map((s) => s.usedEscalationFallback)),
        latencyP50Ms: percentile(scores.map((s) => s.latencyMs), 50),
        latencyP95Ms: percentile(scores.map((s) => s.latencyMs), 95),
        totalCostUsd: costs.length ? costs.reduce((a, b) => a + b, 0) : null,
        avgCostUsd: costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : null,
    }
}

export function writeReport(report: unknown, tag: string) {
    const dir = join(process.cwd(), "src", "eval", "report");
    mkdirSync(dir, { recursive: true});
    const path = join(dir, `${new Date().toISOString().replace(/[:.]/g, "-")}-${tag}.json`);
    writeFileSync(path, JSON.stringify(report, null,2));
    return path;
}