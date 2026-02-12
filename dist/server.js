"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const multipart_1 = __importDefault(require("@fastify/multipart"));
const config_1 = require("./config");
const jobStore_1 = require("./jobStore");
const jobs_1 = require("./routes/jobs");
const files_1 = require("./routes/files");
const worker_1 = require("./worker");
async function buildServer() {
    const app = (0, fastify_1.default)({
        logger: true,
    });
    await app.register(multipart_1.default);
    const jobStore = new jobStore_1.JobStore();
    await (0, jobs_1.jobsRoutes)(app, { jobStore });
    await (0, files_1.filesRoutes)(app);
    (0, worker_1.startWorker)(jobStore);
    app.get("/health", async () => {
        return { status: "ok" };
    });
    return app;
}
async function main() {
    const app = await buildServer();
    try {
        await app.listen({
            port: config_1.config.port,
            host: config_1.config.host,
        });
        app.log.info(`FreeConverter rodando em http://${config_1.config.host}:${config_1.config.port}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}
void main();
//# sourceMappingURL=server.js.map