"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jobsRoutes = jobsRoutes;
const node_crypto_1 = require("node:crypto");
const node_stream_1 = require("node:stream");
const storageService_1 = require("../storageService");
async function jobsRoutes(app, opts) {
    const { jobStore } = opts;
    app.post("/jobs", async (request, reply) => {
        const contentType = request.headers["content-type"] || "";
        const jobId = (0, node_crypto_1.randomUUID)();
        const inputPath = await (0, storageService_1.getInputPathForJob)(jobId);
        if (contentType.startsWith("multipart/form-data")) {
            const file = await request.file();
            if (!file) {
                return reply.status(400).send({
                    ok: false,
                    errorCode: "NO_FILE",
                    message: "Nenhum arquivo enviado.",
                });
            }
            await (0, storageService_1.saveStreamToFile)(file.file, inputPath);
        }
        else {
            const body = request.body;
            const inputUrl = body?.inputUrl;
            if (!inputUrl) {
                return reply.status(400).send({
                    ok: false,
                    errorCode: "INVALID_BODY",
                    message: "Informe inputUrl no corpo JSON ou envie um arquivo multipart.",
                });
            }
            let url;
            try {
                url = new URL(inputUrl);
                if (!["http:", "https:"].includes(url.protocol)) {
                    throw new Error("Protocolo não suportado");
                }
            }
            catch {
                return reply.status(400).send({
                    ok: false,
                    errorCode: "INVALID_URL",
                    message: "inputUrl inválido. Use uma URL http(s).",
                });
            }
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 60000);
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
                const nodeStream = node_stream_1.Readable.fromWeb(response.body);
                await (0, storageService_1.saveStreamToFile)(nodeStream, inputPath);
            }
            catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                return reply.status(400).send({
                    ok: false,
                    errorCode: "DOWNLOAD_ERROR",
                    message,
                });
            }
            finally {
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
        const { jobId } = request.params;
        const job = jobStore.getJob(jobId);
        if (!job) {
            return reply.status(404).send({
                ok: false,
                errorCode: "JOB_NOT_FOUND",
                message: "Job não encontrado.",
            });
        }
        const baseUrl = `${request.protocol}://${request.headers.host}`;
        const outputUrl = job.status === "done"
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
//# sourceMappingURL=jobs.js.map