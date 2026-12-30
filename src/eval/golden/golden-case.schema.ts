import z from "zod";

const RequestType = z.enum(["findDelivery", "findPickup", "registerPickupDelay", "registerIncident", "registerClientComplaint"])

export const GoldenCaseSchema = z.object({
    id: z.string().min(1),
    category: z.enum(["delivery", "pickup", "incident", "complaint", "edge"]),
    input: z.string().min(1),
    expected: z.object({
        requestType: RequestType.optional(),
        referenceId: z.string().nullable().optional(),
        clientRef: z.string().nullable().optional(),
        conversationalTone: z.enum(["calm", "neutral", "anxious", "angry"]).optional(),
        sugestedPriority: z.number().min(0).max(10).optional(),
        priorityTolerance: z.number().int().min(0).max(3).default(1),
        humanInterventionRequired: z.boolean().optional(),
        requiredTools: z.array(z.string()).optional(),
        forbiddenTools: z.array(z.string()).optional()
    }).strict(),
    notes: z.string().optional()
}).strict();

export type GoldenCase = z.infer<typeof GoldenCaseSchema>;