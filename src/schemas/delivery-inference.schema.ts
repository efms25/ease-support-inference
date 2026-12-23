import * as z from "zod";
import { ConversationalTone } from "./conversation-tone.enum.ts";

const HumanIntervention = z.object({
    required: z.boolean().default(false),
    justification: z.string().min(0).max(200)
})

const DeliveyInferenceSchema = z.object({
    requestType: z.string(),
    referenceId: z.string().nullable(),
    clientRef: z.string().nullable(),
    conversationalTone: z.enum(ConversationalTone).nullable(),
    sugestedPriority: z.number().int().min(0).max(10),
    operationalSumary: z.string().trim().min(1).max(200),
    nextAction: z.string().trim().min(0).max(150).nullable(),
    humanIntervention: HumanIntervention,
})

export type TriageOutput = z.infer<typeof DeliveyInferenceSchema>


export {
    DeliveyInferenceSchema,
}