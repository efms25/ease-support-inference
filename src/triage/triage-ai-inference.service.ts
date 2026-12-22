import { randomUUID } from "crypto";
import type { AiProvider } from "../infrastructure/ai/AiProvider.interface.ts";
import type { AiProviderOptions } from "../infrastructure/ai/AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "../infrastructure/ai/AiProviderQuestion.type.ts";
import { DeliveyInferenceSchema } from "../schemas/delivery-inference.schema.ts";
import { TriageInstructionPrompt } from "./triage.prompts-factory.ts";
import { TriageService } from "./triage.service.ts";
import { tools } from "./triage.tools.ts";
import type { TriageTask } from "./triage.contracts.ts";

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

    const baseOptions: AiProviderOptions = {
      sessionId: `ses_${randomUUID()}`,
      temperature: 0.7,
      outputFormat: outputSchema,
    };

    let response = await this.aiProvider.generate(
      instructions,
      message,
      tools,
      {
        ...baseOptions,
        task: "triage.classify",
      },
    );

    const maxIterations = 10;
    let iterations = 0;
    let shouldEscalate = false;

    while (iterations < maxIterations) {
      const calls = response.functionCalls;

      if (!calls || !calls.length) {
        break;
      }

      const output_calls = await Promise.all(
        calls.map(async (call): Promise<AiProviderQuestion> => {
          try {
            const args = JSON.parse(call?.arguments || "{}");
            const result = await this.functionHandler(call.name, args);

            return {
              type: "function_call_output",
              call_id: call.call_id,
              output: JSON.stringify(result),
            };
          } catch (error) {
            shouldEscalate = true;
            return {
              type: "function_call_output",
              call_id: call.call_id,
              output: JSON.stringify({ error: String(error) }),
            };
          }
        }),
      );

      message = [...message, ...calls, ...output_calls];
      iterations++;
      if (iterations >= 2) {
        shouldEscalate = true;
      }

      const task: TriageTask = shouldEscalate
        ? "triage.escalation"
        : "triage.tool_step";

      response = await this.aiProvider.generate(instructions, message, tools, {
        ...baseOptions,
        task,
      });
    }

    if (response.content && this.isValidTriageContent(response.content)) {
      return response.content;
    }

    const escalationResponse = await this.aiProvider.generate(
      instructions,
      message,
      tools,
      {
        ...baseOptions,
        task: "triage.escalation",
      },
    );

    return escalationResponse.content;
  }

  private isValidTriageContent(content: string): boolean {
    try {
      return DeliveyInferenceSchema.safeParse(JSON.parse(content)).success;
    } catch {
      return false;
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
        return this.triageService.registerPickupDelay(
          args.id,
          args.report,
          args.reportedAt,
        );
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
          args.messages,
          args.justification,
          args.chatId,
          args.refId,
        );
      }
    }
  }
}
