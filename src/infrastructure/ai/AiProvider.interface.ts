import type { AiProviderOptions } from "./AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "./AiProviderQuestion.type.ts";
import type { AiProviderResponse } from "./AiProviderResponse.type.ts";

export interface AiProvider {
    generate(messages: AiProviderQuestion[], options?: AiProviderOptions): Promise<AiProviderResponse>
}