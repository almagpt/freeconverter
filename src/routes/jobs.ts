import { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { JobStore } from "../jobStore";
import {
  getInputPathForJob,
  saveStreamToFile,
} from "../storageService";

interface JobsRouteOptions {
  jobStore: JobStore;
}

export async function jobsRoutes(app: FastifyInstance, opts: JobsRouteOptions): Promise<void> {
  const { jobStore } = opts;

  app.post("/jobs", async (request, reply) => {
    const contentType = request.headers["content-type"] || "";

    const jobId = randomUUID();
    const inputPath = await getInputPathForJob(jobId);

    if (contentType.startsWith("multipart/form-data")) {
      const file = await (request as any).file();
      if (!file) {
        return reply.status(400).send({
          ok: false,
          errorCode: "NO_FILE",
          message: "Nenhum arquivo enviado.",
        });
      }

      await saveStreamToFile(file.file, inputPath);
    } else {
      const body = request.body as { inputUrl?: string } | undefined;
      const inputUrl = body?.inputUrl;

      if (!inputUrl) {
        return reply.status(400).send({
          ok: false,
          errorCode: "INVALID_BODY",
          message: "Informe inputUrl no corpo JSON ou envie um arquivo multipart.",
        });
      }

      let url: URL;
      try {
        url = new URL(inputUrl);
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Protocolo não suportado");
        }
      } catch {
        return reply.status(400).send({
          ok: false,
          errorCode: "INVALID_URL",
          message: "inputUrl inválido. Use uma URL http(s).",
        });
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60_000);

      try {
        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          return reply.status(400).send({
            ok: false,
            errorCode: "DOWNLOAD_FAILED",
            message: `Falha ao baixar arquivo: status ${response.status}`,
          });
        }

        // response.body é um ReadableStream Web; convertemos para stream Node
        const nodeStream = Readable.fromWeb(response.body as any);
        await saveStreamToFile(nodeStream as unknown as NodeJS.ReadableStream, inputPath);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({
          ok: false,
          errorCode: "DOWNLOAD_ERROR",
          message,
        });
      } finally {
        clearTimeout(timeout);
      }
    }

    jobStore.createJob(jobId);

    return reply.status(202).send({
      ok: true,
      jobId,
    });
  });

  app.get("/jobs/:jobId", async (request, reply) => {
    const { jobId } = request.params as { jobId: string };
    const job = jobStore.getJob(jobId);

    if (!job) {
      return reply.status(404).send({
        ok: false,
        errorCode: "JOB_NOT_FOUND",
        message: "Job não encontrado.",
      });
    }

    const baseUrl = `${request.protocol}://${request.headers.host}`;
    const outputUrl =
      job.status === "done"
        ? `${baseUrl}/files/${job.id}`
        : undefined;

    return reply.send({
      ok: true,
      jobId: job.id,
      status: job.status,
      errorMessage: job.errorMessage,
      outputUrl,
    });
  });
}

