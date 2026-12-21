import type { FunctionTool } from "openai/resources/responses/responses.mjs";
import type { AiModelProviderRegistry } from "../AiModelsProvider.registry.ts";
import type { AiProvider } from "../AiProvider.interface.ts";
import type { AiProviderQuestion } from "../AiProviderQuestion.type.ts";
import type { ModelRouter } from "./model-router.ts";
import type { ModelRoute, RoutingContext } from "./model-routing.types.ts";
import type { AiProviderOptions } from "../AiProviderOptions.type.ts";
import type { AiProviderResponse } from "../AiProviderResponse.type.ts";

export type OnRouteResolved = (
  route: ModelRoute,
  context: RoutingContext,
) => void;

export class RoutingAiProvider implements AiProvider {
  constructor(
    private readonly registry: AiModelProviderRegistry,
    private readonly router: ModelRouter,
    private readonly onRouteResolved?: OnRouteResolved,
  ) {}

  async generate(
    instructions: string,
    messages: AiProviderQuestion[],
    tools?: FunctionTool[],
    options?: AiProviderOptions,
  ): Promise<AiProviderResponse> {
    const context: RoutingContext = {
      task: options?.task,
      tier: options?.tier,
    };

    const route = this.router.resolve(context);
    this.onRouteResolved?.(route, context);

    const provider = this.registry.get(route.provider);

    if(!provider) {
        throw new Error("Provider from route not found in registry")
    }

    return provider?.generate(instructions, messages, tools, {
      ...(options ?? {}),
      model: route.model,
    });
  }
}
