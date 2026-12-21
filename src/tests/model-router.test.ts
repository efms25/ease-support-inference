import { describe, expect, it } from "@jest/globals"
import type { ModelCatalog } from "../infrastructure/ai/routing/model-routing.types.ts";
import { ModelRouter } from "../infrastructure/ai/routing/model-router.ts";
import { triageModelPolicy } from "../triage/triage.model-policy.ts";

const catalog: ModelCatalog = {
  default: { provider: "opencode-go", model: "gpt-6-luna" },
  tiers: {
    low: { provider: "opencode-go", model: "mimo-v2.6-flash" },
    high: { provider: "opencode-go", model: "gpt-6-luna" },
  },
};

describe("ModelRouter", () => {
    const router = new ModelRouter(catalog, triageModelPolicy);

    it("uses LOW_MODEL for classifying and tool steps", () => {
        expect(router.resolve({task: "triage.classify"})).toMatchObject({
            provider: "opencode-go",
            model: "mimo-v2.6-flash",
            tier: "low"
        });
        expect(router.resolve({task: "triage.tool_step"})).toMatchObject({
            model: "mimo-v2.6-flash",
            tier: "low"
        });
    });

    it("uses HIGH_MODEL in escalation", () => {
        expect(router.resolve({task: "triage.escalation"})).toMatchObject({
            model: "gpt-6-luna",
            tier: "high"
        })
    })
    
    it("falls on DEFAULT_MODEL without task and respects the explicit override", () => {
        expect(router.resolve()).toMatchObject({
            model: "gpt-6-luna",
            tier: "default",
        })
        expect(router.resolve({tier: 'high'})).toMatchObject({
            model: "gpt-6-luna",
            tier: "high",
        })
    })
})