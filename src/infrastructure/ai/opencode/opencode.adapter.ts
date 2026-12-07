import OpenAI from "openai";
import type { AiProvider } from "../AiProvider.interface.ts";
import type { AiProviderOptions } from "../AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "../AiProviderQuestion.type.ts";
import type { AiProviderResponse } from "../AiProviderResponse.type.ts";
import { randomUUID } from "node:crypto";
import type { FunctionTool } from "openai/resources/responses/responses.mjs";

export class OpencodeAdapter implements AiProvider {
    private client: OpenAI

    constructor() {
        this.client = new OpenAI({
            apiKey: process.env.MODEL_PROVIDER_API_KEY,
            baseURL: process.env.MODEL_PROVIDER_URL
        })
    }
    async generate(messages: AiProviderQuestion[], options?: AiProviderOptions, tools?: FunctionTool[]): Promise<AiProviderResponse> {
        const instructions = 'Answer in at most 300 characters';
        const model = options?.model || process.env.DEFAULT_MODEL || 'hy4-flash';
        
        const inference = await this.client.responses.create({
            model,
            instructions,
            input: messages,
            tools: tools ?? []
        },{
            headers: {
                "x-opencode-session": options?.id ??randomUUID(),
                'User-Agent': "ease-support-inference/1.0"
            }
        });


        const response:AiProviderResponse = {
            content: inference.output_text,
            id: inference.id,
            model,
            usage: {
                inputTokens: inference.usage?.input_tokens,
                outputToken: inference.usage?.output_tokens,
                totalTokens: inference.usage?.total_tokens
            }
        }

        return response;
    }

}