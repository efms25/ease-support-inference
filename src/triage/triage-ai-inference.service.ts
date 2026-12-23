import { randomUUID } from "crypto";
import type { AiProvider } from "../infrastructure/ai/AiProvider.interface.ts";
import type { AiProviderOptions } from "../infrastructure/ai/AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "../infrastructure/ai/AiProviderQuestion.type.ts";
import { DeliveyInferenceSchema } from "../schemas/delivery-inference.schema.ts";
import { TriageInstructionPrompt } from "./triage.prompts-factory.ts";
import { TriageService } from "./triage.service.ts";
import { tools } from "./triage.tools.ts";
import type {
  ToolCallTrace,
  TriageRunOptions,
  TriageRunResult,
  TriageTask,
} from "./triage.contracts.ts";

export class TriageAiInferenceService {
  constructor(
    private readonly triageService: TriageService,
    private readonly aiProvider: AiProvider,
  ) {}

  async generateTriageOperationResponse(input: string) {
    const result = await this.runTriage(input);
    return result.content;
  }

  async runTriage(input: string, options: TriageRunOptions = {}) {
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
      temperature: options.temperature ?? 0.7,
      outputFormat: outputSchema,
      ...(options.tier ? { tier: options.tier } : {}),
    };
    const trace: TriageRunResult["trace"] = {
      steps: [],
      toolCalls: [],
      iterations: 0,
      escalated: false,
      finalSource: "model",
    };

    const callModel = async (task: TriageTask, m: AiProviderQuestion[]) => {
      const t0 = performance.now();
      const r = await this.aiProvider.generate(instructions, m, tools, {
        ...baseOptions,
        task,
      });

      trace.steps.push({
        task,
        durationMs: Math.round(performance.now() - t0),
        functionCallNames: (r.functionCalls ?? []).map((c) => c.name),
        ...(r.model ? { model: r.model } : {}),
        ...(r.provider ? { provider: r.provider } : {}),
        ...(r.usage ? { usage: r.usage } : {}),
      });
      return r;
    };

    let response = await callModel("triage.classify", message);

    const maxIterations = 10;
    let shouldEscalate = false;

    while (trace.iterations < maxIterations) {
      const calls = response.functionCalls;

      if (!calls || !calls.length) {
        break;
      }

      const output_calls = await Promise.all(
        calls.map(async (call): Promise<AiProviderQuestion> => {
          const record: ToolCallTrace = {
            name: call.name,
            args: call.arguments,
            ok: true,
          };

          try {
            const args = JSON.parse(call?.arguments || "{}");
            record.args = args;

            const result = await this.functionHandler(call.name, args);
            trace.toolCalls.push(record);

            return {
              type: "function_call_output",
              call_id: call.call_id,
              output: JSON.stringify(result),
            };
          } catch (error) {
            shouldEscalate = true;

            trace.toolCalls.push({
              ...record,
              ok: false,
              error: String(error),
            });

            return {
              type: "function_call_output",
              call_id: call.call_id,
              output: JSON.stringify({ error: String(error) }),
            };
          }
        }),
      );

      message = [...message, ...calls, ...output_calls];
      trace.iterations++;

      if (trace.iterations >= 2) {
        shouldEscalate = true;
      }

      if (shouldEscalate) {
        trace.escalated = true;
      }

      const task: TriageTask = shouldEscalate
        ? "triage.escalation"
        : "triage.tool_step";

      response = await callModel(task, message);
    }

    let parsed = this.tryParse(response.content);

    if (parsed == null) {
      trace.finalSource = "escalation-fallback";
      trace.escalated = true;

      response = await callModel("triage.escalation", message);
      parsed = this.tryParse(response.content)
    }

    return {
      content: response.content,
      output: parsed,
      valid: parsed != null,
      trace
    }
  }

  private tryParse(content: string) {
    try {
      const json = JSON.parse(content);
      return DeliveyInferenceSchema.safeParse(json).success ? json : null;
    } catch {
      return null;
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
      case "registerClientComplaint": {
        return this.triageService.registerClientComplaint(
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
