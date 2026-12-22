import type { ModelPolicy, ModelTier } from "../infrastructure/ai/routing/model-routing.types.ts";
import type { TriageTask } from "./triage.contracts.ts";

const policy: Record<TriageTask, ModelTier> = {
  "triage.classify": "low",
  "triage.tool_step": "low",
  "triage.escalation": "high",
};

export const triageModelPolicy: ModelPolicy = policy;
