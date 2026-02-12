import { JobStore } from "./jobStore";
import { convertToMp4H264 } from "./ffmpegService";
import { deleteFileIfExists, getInputPathForJob, getOutputPathForJob } from "./storageService";

export function startWorker(jobStore: JobStore): void {
  const concurrency = 1;
  let running = 0;

  async function tick() {
    if (running >= concurrency) return;

    const job = jobStore.getNextQueued();
    if (!job) return;

    running += 1;
    try {
      jobStore.updateJob(job.id, { status: "processing" });

      const inputPath = await getInputPathForJob(job.id);
      const outputPath = await getOutputPathForJob(job.id);

      const start = Date.now();
      await convertToMp4H264(inputPath, outputPath);
      const durationMs = Date.now() - start;

      await deleteFileIfExists(inputPath);

      jobStore.updateJob(job.id, {
        status: "done",
        errorMessage: undefined,
      });

      // eslint-disable-next-line no-console
      console.log(`[worker] Job ${job.id} concluído em ${durationMs}ms`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      jobStore.updateJob(job.id, {
        status: "error",
        errorMessage: message,
      });

      // eslint-disable-next-line no-console
      console.error(`[worker] Job ${job.id} falhou: ${message}`);
    } finally {
      running -= 1;
    }
  }

  setInterval(tick, 1000);
}

