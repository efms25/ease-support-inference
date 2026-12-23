import type { ModelTier } from "../infrastructure/ai/routing/model-routing.types.ts";

export type TriageTask =
  | "triage.classify"
  | "triage.tool_step"
  | "triage.escalation";

export type TriageUsage = {
  inputTokens?: number | undefined;
  outputTokens?: number | undefined;
  totalTokens?: number | undefined;
};

export type ToolCallTrace = {
  name: string;
  args: unknown;
  ok: boolean;
  error?: string;
};

export type StepTrace = {
  task: TriageTask;
  model?: string;
  provider?: string;
  durationMs: number;
  functionCallNames: string[];
  usage?: TriageUsage;
};

export type TriageRunResult = {
  content: string;
  output: unknown | null;
  valid: boolean;
  trace: {
    steps: StepTrace[];
    toolCalls: ToolCallTrace[];
    iterations: number;
    escalated: boolean;
    finalSource: "model" | "escalation-fallback";
  };
};

export type TriageRunOptions = { temperature?: number; tier?: ModelTier };
