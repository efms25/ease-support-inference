import type { FastifyInstance, FastifyRequest } from "fastify";
import type { TriageController } from "./triage.controller.ts";

export async function triageRoutes(
  app: FastifyInstance,
  controller: TriageController,
) {
  app.post("/ask", (request: FastifyRequest<{ Body: { input: string } }>, reply) => controller.inference(request, reply));
}
