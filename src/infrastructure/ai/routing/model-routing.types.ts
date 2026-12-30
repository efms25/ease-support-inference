import type { AiProviderName } from "../ProviderName.type.ts";

export type ModelTier = 'low' | 'high';

export type ModelRef = {
    provider: AiProviderName;
    model: string,
    supportsJsonSchemaWithTools?: boolean
}

export type ModelCatalog = {
    default: ModelRef;
    tiers: Record<ModelTier, ModelRef>
}

export type ModelPolicy = Record<string, ModelTier>

export type RoutingContext = {
    task?: string | undefined;
    tier?: ModelTier | undefined;
}

export type ModelRoute = ModelRef & {
    tier: ModelTier | "default";
    task?: string | undefined
}