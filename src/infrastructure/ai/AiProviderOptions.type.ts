import type { ModelTier } from "./routing/model-routing.types.ts";

export type AiProviderOptions = {
    id?: string;
    sessionId?: string;
    model?: string;
    task?: string;
    tier?: ModelTier;
    temperature?: number;
    seed?: string;
    max_tokens?: number;
    outputFormat?: Record<string, unknown>
}