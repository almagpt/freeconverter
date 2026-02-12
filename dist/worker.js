"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startWorker = startWorker;
const ffmpegService_1 = require("./ffmpegService");
const storageService_1 = require("./storageService");
function startWorker(jobStore) {
    const concurrency = 1;
    let running = 0;
    async function tick() {
        if (running >= concurrency)
            return;
        const job = jobStore.getNextQueued();
        if (!job)
            return;
        running += 1;
        try {
            jobStore.updateJob(job.id, { status: "processing" });
            const inputPath = await (0, storageService_1.getInputPathForJob)(job.id);
            const outputPath = await (0, storageService_1.getOutputPathForJob)(job.id);
            const start = Date.now();
            await (0, ffmpegService_1.convertToMp4H264)(inputPath, outputPath);
            const durationMs = Date.now() - start;
            await (0, storageService_1.deleteFileIfExists)(inputPath);
            jobStore.updateJob(job.id, {
                status: "done",
                errorMessage: undefined,
            });
            // eslint-disable-next-line no-console
            console.log(`[worker] Job ${job.id} concluído em ${durationMs}ms`);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            jobStore.updateJob(job.id, {
                status: "error",
                errorMessage: message,
            });
            // eslint-disable-next-line no-console
            console.error(`[worker] Job ${job.id} falhou: ${message}`);
        }
        finally {
            running -= 1;
        }
    }
    setInterval(tick, 1000);
}
//# sourceMappingURL=worker.js.map