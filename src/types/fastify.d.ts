import type { AiModelProviderRegistry } from "../infrastructure/ai/AiModelsProvider.registry.ts";

declare module "fastify" {
    interface FastifyInstance {
        "aiProviders": AiModelProviderRegistry
    }
}