export type AiProviderOptions = {
    id?: string;
    model?: string;
    temperatura?: number;
    seed?: string;
    max_tokens?: number;
    outputFormat?: Record<string, unknown>
}