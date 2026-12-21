import z from "zod";
import type { ModelCatalog, ModelRef } from "./model-routing.types.ts";
import type { AiProviderName } from "../ProviderName.type.ts";

const modelRefSchema = z
  .string()
  .regex(/^[^/]+\/.+$/, "Use o formato <provider>/<model>")
  .transform((raw): ModelRef => {
    const separator = raw.indexOf("/");
    return {
      provider: raw.slice(0, separator) as AiProviderName,
      model: raw.slice(separator + 1),
    };
  });

const envSchema = z.object({
    DEFAULT_MODEL: modelRefSchema,
    LOW_MODEL: modelRefSchema,
    HIGH_MODEL: modelRefSchema
})

export function loadModelCatalog(
    env: NodeJS.ProcessEnv = process.env
): ModelCatalog {
    const parsed = envSchema.safeParse(env);

    if(!parsed.success) {
        throw new Error(
            `Configuração de modelos inválida: ${parsed.error.message}`
        )
    }

    return {
        default: parsed.data.DEFAULT_MODEL,
        tiers: {
            low: parsed.data.LOW_MODEL,
            high: parsed.data.HIGH_MODEL
        }
    }
}