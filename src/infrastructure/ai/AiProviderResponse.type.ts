import type { FuncitonCallItem } from "./AiProviderQuestion.type.ts";

export type AiProviderResponse = {
    id?: string;
    content: string;
    functionCalls?: Array<FuncitonCallItem>;
    provider?: string;
    model?: string;
    usage?: {
        inputTokens: number | undefined;
        outputToken: number | undefined;
        totalTokens: number | undefined;
    }
}