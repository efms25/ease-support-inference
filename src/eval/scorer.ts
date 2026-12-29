import type { TriageOutput } from "../schemas/delivery-inference.schema.ts";
import type { TriageRunResult } from "../triage/triage.contracts.ts";
import type { GoldenCase } from "./golden/golden-case.schema.ts";

export type CaseScore = {
  id: string;
  valid: boolean;
  latencyMs: number;
  costUsd: number | null;
  priorityAbsError: number | null;
  checks: {
    requestType?: boolean;
    referenceId?: boolean;
    clientRef?: boolean;
    conversationalTone?: boolean;
    humanInterventionRequired?: boolean;
    priorityWithinTolerance?: boolean;
    toolsOk?: boolean;
    noForbiddenTools?: boolean;
  };
  observedRequestType: string | null;
  desiredRequestType: string | null;
  toolNames: string[];
  loopExhausted: boolean;
  usedEscalationFallback: boolean;
  providerError?: string;
};
export function scoreCase(
  golden: GoldenCase,
  run: TriageRunResult | null,
  latencyMs: number,
  costUsd: number | null,
  providerError?: string,
): CaseScore {
  const exp = golden.expected;
  const out = run ? (run.output as TriageOutput | null) : null;
  const toolNames = run ? run.trace.toolCalls.map((t) => t.name) : [];
  const checks: CaseScore["checks"] = {};

  if (exp.requestType !== undefined)
    checks.requestType = out?.requestType === exp.requestType;
  if (exp.referenceId !== undefined)
    checks.referenceId =
      (out?.referenceId ?? null) === (exp.referenceId ?? null);
  if (exp.clientRef !== undefined)
    checks.clientRef = (out?.clientRef ?? null) === (exp.clientRef ?? null);
  if (exp.conversationalTone !== undefined)
    checks.conversationalTone =
      out?.conversationalTone === exp.conversationalTone;
  if (exp.humanInterventionRequired !== undefined)
    checks.humanInterventionRequired =
      out?.humanIntervention.required === exp.humanInterventionRequired;

  let priorityAbsError: number | null = null;
  if (exp.sugestedPriority !== undefined && out) {
    priorityAbsError = Math.abs(out.sugestedPriority - exp.sugestedPriority);
    checks.priorityWithinTolerance = priorityAbsError <= exp.priorityTolerance;
  }
  if (exp.requiredTools)
    checks.toolsOk = exp.requiredTools.every((t) => toolNames.includes(t));
  if (exp.forbiddenTools)
    checks.noForbiddenTools = exp.forbiddenTools.every(
      (t) => !toolNames.includes(t),
    );

  return {
    id: golden.id,
    valid: run?.valid ?? false,
    latencyMs: Math.round(latencyMs),
    costUsd,
    priorityAbsError,
    checks,
    observedRequestType: out?.requestType ?? null,
    desiredRequestType: exp.requestType ?? null,
    toolNames,
    loopExhausted: run ? run.trace.iterations >= 10 : false,
    usedEscalationFallback: run
      ? run.trace.finalSource === "escalation-fallback"
      : false,
    ...(providerError ? { providerError } : {}),
  };
}