import type { FunctionTool } from "openai/resources/responses/responses.mjs";
import type { AiProviderOptions } from "./AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "./AiProviderQuestion.type.ts";
import type { AiProviderResponse } from "./AiProviderResponse.type.ts";

export interface AiProvider {
    generate(instructions: string, messages: AiProviderQuestion[], tools?: FunctionTool[], options?: AiProviderOptions): Promise<AiProviderResponse>
}