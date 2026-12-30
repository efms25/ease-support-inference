import "dotenv/config";

import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { AiModelProviderRegistry } from "../infrastructure/ai/AiModelsProvider.registry.ts";
import { OpencodeAdapter } from "../infrastructure/ai/opencode/opencode.adapter.ts";
import { loadModelCatalog } from "../infrastructure/ai/routing/model-catalog.ts";
import { ModelRouter } from "../infrastructure/ai/routing/model-router.ts";
import type { ModelTier } from "../infrastructure/ai/routing/model-routing.types.ts";
import { RoutingAiProvider } from "../infrastructure/ai/routing/routing-ai.provider.ts";
import { createMockDb } from "../infrastructure/database/mock-db.ts";
import { TriageAiInferenceService } from "../triage/triage-ai-inference.service.ts";
import { triageModelPolicy } from "../triage/triage.model-policy.ts";
import { TriageService } from "../triage/triage.service.ts";
import { loadGoldenCases } from "./golden/load-golden.ts";
import { estimateRunCostUsd } from "./pricing.ts";
import { scoreCase, type CaseScore } from "./scorer.ts";
import { TriageInstructionPrompt } from "../triage/triage.prompts-factory.ts";
import { summarize, writeReport } from "./report.ts";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k ?? "", v ?? "true"];
  }),
);

const tier: ModelTier | undefined =
  args.tier === "low" || args.tier === "high" ? args.tier : undefined;
const temperature =
  args.temperature !== undefined ? Number(args.temperature) : 0;
const tag = args.tag ?? "baseline";

function buildService() {
  const catalog = loadModelCatalog();
  const registry = new AiModelProviderRegistry();
  registry.register("opencode-go", new OpencodeAdapter());
  const router = new ModelRouter(catalog, triageModelPolicy);
  return new TriageAiInferenceService(
    new TriageService(createMockDb()),
    new RoutingAiProvider(registry, router),
  );
}

const scores: CaseScore[] = [];
for (const golden of loadGoldenCases()) {
  const startedAt = performance.now();
  try {
    const run = await buildService().runTriage(golden.input, {
      temperature,
      ...(tier ? { tier } : {}),
    });
    scores.push(
      scoreCase(
        golden,
        run,
        performance.now() - startedAt,
        estimateRunCostUsd(run),
      ),
    );
  } catch (error) {
    scores.push(
      scoreCase(
        golden,
        null,
        performance.now() - startedAt,
        null,
        String(error),
      ),
    );
  }
}
const providerErrors = scores.filter((s) => s.providerError);

if (providerErrors.length === scores.length) {
  console.error(
    "Todos os casos falharam por erro de provider; relatório NÃO gravado.",
    scores[0]?.providerError,
  );
  process.exit(1);
}

if (providerErrors.length > 0) {
  console.warn(
    `${providerErrors.length}/${scores.length} casos falharam por erro de provider:`,
    providerErrors.map((s) => `${s.id}: ${s.providerError}`),
  );
}
const prompthash = createHash("sha256")
  .update(TriageInstructionPrompt())
  .digest("hex")
  .slice(0, 12);
const summary = summarize(scores);
const path = writeReport(
  {
    runAt: new Date().toISOString(),
    tag,
    tier: tier ?? "policy",
    temperature,
    prompthash,
    summary,
    cases: scores,
  },
  tag,
);

console.table(summary);
console.log(
  "failures:",
  scores
    .filter((s) => !s.valid || Object.values(s.checks).includes(false))
    .map((s) => s.id),
);
console.log(
  "tools por caso:",
  Object.fromEntries(scores.map((s) => [s.id, s.toolNames])),
);
console.log("report:", path);
