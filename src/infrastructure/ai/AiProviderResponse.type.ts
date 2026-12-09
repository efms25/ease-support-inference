export type AiProviderResponse = {
    id?: string;
    content: string;
    functionCalls?: unknown;
    provider?: string;
    model?: string;
    usage?: {
        inputTokens: number | undefined;
        outputToken: number | undefined;
        totalTokens: number | undefined;
    }
}