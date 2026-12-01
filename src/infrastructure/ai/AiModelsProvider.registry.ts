import type { AiProvider } from "./AiProvider.interface.ts";
import type { AiProviderName } from "./ProviderName.type.ts";

export class AiModelProviderRegistry {
  private models = new Map<string, AiProvider>();

  register(name: AiProviderName, model: AiProvider) {
    this.models.set(name, model);
  }

  get(key: AiProviderName) {
    if(!this.models.get(key)) {
        throw new Error(`Model ${key} not found`);
    }

    return this.models.get(key);
  }
}
