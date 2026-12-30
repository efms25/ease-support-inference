export type ModelCapabilities = {
    supportsJsonSchemaWithTools: boolean,
    supportsTemperature: boolean
}

const DEFAULTS: ModelCapabilities = {
    supportsJsonSchemaWithTools: true,
    supportsTemperature: true,
}

const CAPABILITIES: Record<string, ModelCapabilities> = {
    "mimo-v2.6-flash": { supportsJsonSchemaWithTools: false, supportsTemperature: true},
    "mimo-v2.6-pro": { supportsJsonSchemaWithTools: false, supportsTemperature: true},
    "gpt-6-luna": { supportsJsonSchemaWithTools: true, supportsTemperature: false},
}

export function getModelCapabilities(model?: string): ModelCapabilities {
    return model ? (CAPABILITIES[model] ?? DEFAULTS) : DEFAULTS
}

