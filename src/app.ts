import Fastify from 'fastify'
import { triageRoutes } from './triage/triage.routes.ts'
import { TriageController } from './triage/triage.controller.ts'
import { AiModelProviderRegistry } from './infrastructure/ai/AiModelsProvider.registry.ts'
import { OpencodeAdapter } from './infrastructure/ai/opencode/opencode.adapter.ts'


const app = Fastify({
    logger: true
})

const aiProviderRegistry = new AiModelProviderRegistry();
const opencodeAdapter = new OpencodeAdapter();

aiProviderRegistry.register("opencode-go", opencodeAdapter);

app.decorate('aiProviders', aiProviderRegistry);

const triageController = new TriageController(app);

app.register(async (instance) => {
    await triageRoutes(instance, triageController);
})


app.get('/', async () => {
    return {
        message: 'up'
    }
})

app.get('/health', async () => {
    return {
        status: 'ok',
        timeStamp: new Date().toISOString()
    }
})


export default app