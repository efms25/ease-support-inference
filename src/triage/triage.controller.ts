import type { FastifyReply, FastifyRequest } from "fastify";
import { TriageAiInferenceService } from "./triage-ai-inference.service.ts";

export class TriageController {
  constructor(
    private readonly triageAiInferenceService: TriageAiInferenceService,
  ) {}

  async inference(
    request: FastifyRequest<{ Body: { input: string } }>,
    reply: FastifyReply,
  ) {
    const { input } = request.body;

    if (!input) {
      return reply.code(400).send("Input field is required");
    }

    const response =
      await this.triageAiInferenceService.generateTriageOperationResponse(
        input,
      );

    return reply.code(200).send(response);
  }
}
