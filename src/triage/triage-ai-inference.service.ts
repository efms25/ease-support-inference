import type { AiProvider } from "../infrastructure/ai/AiProvider.interface.ts";
import type { AiProviderOptions } from "../infrastructure/ai/AiProviderOptions.type.ts";
import type { AiProviderQuestion } from "../infrastructure/ai/AiProviderQuestion.type.ts";
import { DeliveyInferenceSchema } from "../schemas/delivery-inference.schema.ts";
import { TriageInstructionPrompt } from "./triage.prompts-factory.ts";
import { tools } from "./triage.tools.ts";

export async function generateTriageOperationResponse(input: string, provider: AiProvider) {
    const instructions = TriageInstructionPrompt();
    const outputSchema = DeliveyInferenceSchema.toJSONSchema();
    
    let message: AiProviderQuestion[] = [{
        role: "user",
        content: input
    }]

    const options: AiProviderOptions = {
        temperatura: 0.7,
        outputFormat: outputSchema
    }

    let response = await provider.generate(
        instructions,
        message,
        tools,
        options
    )

    while(true) {
        const calls = response.functionCalls;
        // implement function calling 
        
        return response;
    }
}