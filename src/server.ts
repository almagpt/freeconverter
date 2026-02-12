import fastify from "fastify";
import multipart from "@fastify/multipart";
import { config } from "./config";
import { JobStore } from "./jobStore";
import { jobsRoutes } from "./routes/jobs";
import { filesRoutes } from "./routes/files";
import { startWorker } from "./worker";

async function buildServer() {
  const app = fastify({
    logger: true,
  });

  await app.register(multipart);

  const jobStore = new JobStore();

  await jobsRoutes(app, { jobStore });
  await filesRoutes(app);

  startWorker(jobStore);

  app.get("/health", async () => {
    return { status: "ok" };
  });

  return app;
}

async function main() {
  const app = await buildServer();

  try {
    await app.listen({
      port: config.port,
      host: config.host,
    });
    app.log.info(`FreeConverter rodando em http://${config.host}:${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

void main();

