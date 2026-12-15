import type { FunctionTool } from "openai/resources/responses/responses.mjs";

export const tools: FunctionTool[] = [
  {
    type: "function" as const,
    name: "findDelivery",
    description: "Query deliveries in the database.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Delivery id" },
      },
      required: ["id"],
      additionalProperties: false 
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "findPickup",
    description: "Query a pickup in the database.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Pickup id" },
      },
      required: ["id"],
      additionalProperties: false 
    },
    strict: true,
    
  },
  {
    type: "function" as const,
    name: "registerPickupDelay",
    description:
      "Register a delay in a pickup if, after checking, the pickup is realy late.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Pickup id" },
        reportedAt: {
          type: "string",
          format: "date",
          description: "Date of the delayed report",
        },
        report: { type: "string", description: "Delay report inform" },
      },
      required: ["id", "reportedAt", "report"],
      additionalProperties: false 
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "registerIncident",
    description: `
        Register incidents of operational problems. 
        Examples: 
          Driver register malformed/incorrect address data or
          Partner informing malformed or incomplete data
      `,
    parameters: {
      type: "object",
      properties: {
        refId: { type: "string", description: "pickup/delivery id" },
        problemDescription: {
          type: "string",
          description: "Full text/message of reported problem",
        },
        type: {
          type: "string",
          enum: ['damaged_product', 'missing_product', 'recipment_unavailable', 'incorrect_addres', 'vehicle_breakdown'],
          description: "The approximate type of conflict informed by the client"
        }
      },
      required: ["refId", "problemDescription", "type"],
      additionalProperties: false 
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "registerClientCompliant",
    description: "Register a client compliant",
    parameters: {
      type: "object",
      properties: {
        client: { type: "string", description: "client informed reference" },
        compliant: {
          type: "string",
          description: "Full text/message of client compliant",
        },
      },
      required: ["client", "compliant"],
      additionalProperties: false 
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "forwardHumanIntervention",
    description: "Forwards the operation to a human",
    parameters: {
      type: "object",
      properties: {
        messages: { type: "array", items: { type: "string"}, description: "List of chat messages" },
        justification: {
          type: "string",
          description: "Why the opperation was forwarded to a human",
        },
        chatId: { type: "string", description: "id of the chat session" },
        refId: { type: "string", description: "Pickup/delivery id" },
      },
      required: ["messages", "justification", "chatId", "refId"],
      additionalProperties: false
    },
    strict: true,
  },
];
