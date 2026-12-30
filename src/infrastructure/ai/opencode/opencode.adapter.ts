import OpenAI from "openai";
import type { AiProvider } from "../AiProvider.interface.ts";
import type { AiProviderOptions } from "../AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "../AiProviderQuestion.type.ts";
import type { AiProviderResponse } from "../AiProviderResponse.type.ts";
import { randomUUID } from "node:crypto";
import type { FunctionTool } from "openai/resources/responses/responses.mjs";
import { getModelCapabilities } from "../routing/model-capabilities.ts";

export class OpencodeAdapter implements AiProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.MODEL_PROVIDER_API_KEY,
      baseURL: process.env.MODEL_PROVIDER_URL,
    });
  }
  async generate(
    instructions: string,
    messages: AiProviderQuestion[],
    tools?: FunctionTool[],
    options?: AiProviderOptions,
  ): Promise<AiProviderResponse> {
    const model = options?.model;

    if (!model) {
      throw new Error(
        "OpencodeAdapter: options.model is required; Resolve trough ModelRouter",
      );
    }

    const outputFormat = options?.outputFormat;

    const capabilities = getModelCapabilities(model);
    const allowJsonSchema =
      outputFormat !== undefined && capabilities.supportsJsonSchemaWithTools;
    const allowTemperature =
      outputFormat !== undefined && capabilities.supportsTemperature;

    const inference = await this.client.responses.create(
      {
        model,
        instructions,
        input: messages,
        tools: tools ?? [],
        ...(options?.max_tokens !== undefined
          ? { max_output_tokens: options.max_tokens }
          : {}),
        ...(allowTemperature ? { temperature: options.temperature } : {}),
        ...(allowJsonSchema
          ? {
              text: {
                format: {
                  type: "json_schema",
                  name: "result",
                  strict: true,
                  schema: outputFormat,
                },
              },
            }
          : {}),
        // previous_response_id: options?.id || null,
      },
      {
        headers: {
          "x-opencode-session": options?.sessionId ?? randomUUID(),
          "User-Agent": "ease-support-inference/1.0",
        },
      },
    );

    const response: AiProviderResponse = {
      content: inference.output_text,
      id: inference.id,
      functionCalls: inference.output.filter(
        (item) => item.type === "function_call",
      ),
      provider: "opencode-go",
      model,
      usage: {
        inputTokens: inference.usage?.input_tokens,
        outputToken: inference.usage?.output_tokens,
        totalTokens: inference.usage?.total_tokens,
      },
    };

    return response;
  }
}
