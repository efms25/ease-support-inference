import Fastify from "fastify";
import { triageRoutes } from "./triage/triage.routes.ts";
import { TriageController } from "./triage/triage.controller.ts";
import { AiModelProviderRegistry } from "./infrastructure/ai/AiModelsProvider.registry.ts";
import { OpencodeAdapter } from "./infrastructure/ai/opencode/opencode.adapter.ts";
import type { AiProviderName } from "./infrastructure/ai/ProviderName.type.ts";
import { TriageAiInferenceService } from "./triage/triage-ai-inference.service.ts";
import { TriageService } from "./triage/triage.service.ts";
import { mockDb } from "./infrastructure/database/mock-db.ts";

const app = Fastify({
  logger: true,
});


// ---- AI models and providers configuration
const aiProviderRegistry = new AiModelProviderRegistry();
const opencodeAdapter = new OpencodeAdapter();

aiProviderRegistry.register("opencode-go", opencodeAdapter);

const provider = aiProviderRegistry.get(
    (process.env.MODEL_PROVIDER_NAME as AiProviderName) ?? "opencode-go",
);

if (!provider) {
    throw new Error("Model provider not found")
}

// ---- Services configuration
const triageService = new TriageService(mockDb)

const triageAiInferenceService = new TriageAiInferenceService(triageService,provider);


// ---- Controllers configuration
const triageController = new TriageController(triageAiInferenceService);


// App registering
app.register(async (instance) => {
  await triageRoutes(instance, triageController);
});

app.get("/", async () => {
  return {
    message: "up",
  };
});

app.get("/health", async () => {
  return {
    status: "ok",
    timeStamp: new Date().toISOString(),
  };
});

export default app;
