import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { AiProviderName } from "../infrastructure/ai/ProviderName.type.ts";
import type { AiProviderQuestion } from "../infrastructure/ai/AiProviderQuestion.type.ts";
import { generateTriageOperationResponse } from "./triage-ai-inference.service.ts";

export class TriageController {
  constructor(
    private readonly app: FastifyInstance
  ) {}

  async inference(
    request: FastifyRequest<{ Body: { input: string } }>,
    reply: FastifyReply,
  ) {
    const { input } = request.body;

    if(!input) {
      return reply.code(400).send("Input field is required")
    }

    console.log(this.app, 'app')

    const provider = this.app.aiProviders.get(
      process.env.MODEL_PROVIDER_NAME as AiProviderName ?? "opencode-go",
    );

    if(!provider) {
      return reply.code(502).send("Model provider not found");
    }

    const response = await generateTriageOperationResponse(input, provider);

    return reply.code(200).send(response);
  }
}
