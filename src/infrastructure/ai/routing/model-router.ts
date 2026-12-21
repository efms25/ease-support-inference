import type { ModelCatalog, ModelPolicy, ModelRoute, RoutingContext } from "./model-routing.types.ts";

export class ModelRouter {
    constructor(
        private readonly catalog: ModelCatalog,
        private readonly policy: ModelPolicy
    ) {}

    resolve(context: RoutingContext = {}): ModelRoute {
        if(context.tier) {
            return {
                ...this.catalog.tiers[context.tier],
                tier: context.tier,
                task: context.task
            }
        }

        const tier = context.task ? this.policy[context.task] : undefined;

        if(tier) {
            return {
                ...this.catalog.tiers[tier],
                tier,
                task: context.task
            }
        }

        return {
            ...this.catalog.default,
            tier: "default",
            task: context.task
        }
    }
}