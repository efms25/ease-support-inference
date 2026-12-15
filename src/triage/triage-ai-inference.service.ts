import { randomUUID } from "crypto";
import type { AiProvider } from "../infrastructure/ai/AiProvider.interface.ts";
import type { AiProviderOptions } from "../infrastructure/ai/AiProviderOptions.type.ts";
import type {
  AiProviderQuestion,
  FuncitonCallItem,
} from "../infrastructure/ai/AiProviderQuestion.type.ts";
import type { MessageRole } from "../infrastructure/ai/Message-role.type.ts";
import { DeliveyInferenceSchema } from "../schemas/delivery-inference.schema.ts";
import { TriageInstructionPrompt } from "./triage.prompts-factory.ts";
import { TriageService } from "./triage.service.ts";
import { tools } from "./triage.tools.ts";

export class TriageAiInferenceService {
  constructor(
    private readonly triageService: TriageService,
    private readonly aiProvider: AiProvider,
  ) {}

  async generateTriageOperationResponse(input: string) {
    const instructions = TriageInstructionPrompt();
    const outputSchema = DeliveyInferenceSchema.toJSONSchema();

    let message: AiProviderQuestion[] = [
      {
        role: "user",
        content: input,
      },
    ];

    const options: AiProviderOptions = {
      sessionId: `ses_${randomUUID()}`,
      temperatura: 0.7,
      outputFormat: outputSchema,
    };

    let response = await this.aiProvider.generate(
      instructions,
      message,
      tools,
      options,
    );

    const maxIterations = 10;
    let iterations = 0;

    while (iterations < maxIterations) {
      const calls = response.functionCalls;

      if (!calls || !calls.length) {
        return response.content;
      }

      const output_calls = await Promise.all(
        calls.map(async (call):Promise<AiProviderQuestion> => {
          const args = JSON.parse(call?.arguments || "{}");
          const result = await this.functionHandler(call.name, args);

          return {
            type: "function_call_output",
            call_id: call.call_id,
            output: JSON.stringify(result),
          };
        }),
      );

      message = [...message, ...calls, ...output_calls];
      response = await this.aiProvider.generate(instructions, message, tools, {
        ...options,
        id: response.id as string,
      });

      iterations++;
    }
  }

  private async functionHandler(name: string, args: any) {
    switch (name) {
      case "findDelivery": {
        return this.triageService.findDelivery(args.id);
      }
      case "findPickup": {
        return this.triageService.findPickup(args.id);
      }
      case "registerPickupDelay": {
        return this.triageService.registerPickupDelay(args.id);
      }
      case "registerIncident": {
        return this.triageService.registerIncident(
          args.refId,
          args.problemDescription,
          args.type,
        );
      }
      case "registerClientCompliant": {
        return this.triageService.registerClientCompliant(
          args.client,
          args.complaint,
        );
      }
      case "forwardHumanIntervention": {
        return this.triageService.forwardHumanIntervention(
          args.message,
          args.justification,
          args.chatId,
          args.refId,
        );
      }
    }
  }
}
