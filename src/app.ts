import Fastify from "fastify";
import { triageRoutes } from "./triage/triage.routes.ts";
import { TriageController } from "./triage/triage.controller.ts";
import { AiModelProviderRegistry } from "./infrastructure/ai/AiModelsProvider.registry.ts";
import { OpencodeAdapter } from "./infrastructure/ai/opencode/opencode.adapter.ts";
import { TriageAiInferenceService } from "./triage/triage-ai-inference.service.ts";
import { TriageService } from "./triage/triage.service.ts";
import { mockDb } from "./infrastructure/database/mock-db.ts";
import { loadModelCatalog } from "./infrastructure/ai/routing/model-catalog.ts";
import { ModelRouter } from "./infrastructure/ai/routing/model-router.ts";
import { triageModelPolicy } from "./triage/triage.model-policy.ts";
import { RoutingAiProvider } from "./infrastructure/ai/routing/routing-ai.provider.ts";

const app = Fastify({
  logger: true,
});

// ---- AI models and providers configuration
const modelCatalog = loadModelCatalog();

const aiProviderRegistry = new AiModelProviderRegistry();
const opencodeAdapter = new OpencodeAdapter();

aiProviderRegistry.register("opencode-go", opencodeAdapter);

const modelRouter = new ModelRouter(modelCatalog, triageModelPolicy);

const aiProvider = new RoutingAiProvider(
  aiProviderRegistry,
  modelRouter,
  (route, context) => {
    app.log.info({ route, context }, "ai.model.route");
  },
);

// ---- Services configuration
const triageService = new TriageService(mockDb);

const triageAiInferenceService = new TriageAiInferenceService(
  triageService,
  aiProvider,
);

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
