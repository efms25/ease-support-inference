import * as z from "zod";
import { ConversationalTone } from "./conversation-tone.enum.ts";

const HumanIntervention = z.object({
    required: z.boolean().default(false),
    justification: z.string().min(0).max(200).optional()
})

const DeliveyInferenceSchema = z.object({
    requestType: z.string(),
    referenceId: z.string().optional(),
    clientRef: z.string().optional(),
    conversationalTone: z.enum(ConversationalTone).optional(),
    sugestedPriority: z.number().int().min(0).max(10),
    operationalSumary: z.string().trim().min(1).max(200),
    nextAction: z.string().trim().min(0).max(150).optional(),
    humanIntervention: HumanIntervention,
})

//DeliverySchema


export {
    DeliveyInferenceSchema
}