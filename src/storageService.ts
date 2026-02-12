import fs from "node:fs";
import path from "node:path";
import { config } from "./config";

async function ensureDir(dir: string): Promise<void> {
  await fs.promises.mkdir(dir, { recursive: true });
}

export async function getInputPathForJob(jobId: string): Promise<string> {
  const dir = config.storage.inputDir;
  await ensureDir(dir);
  return path.join(dir, jobId);
}

export async function getOutputPathForJob(jobId: string): Promise<string> {
  const dir = config.storage.outputDir;
  await ensureDir(dir);
  return path.join(dir, `${jobId}.mp4`);
}

export function getOutputPathForFileId(fileId: string): string {
  return path.join(config.storage.outputDir, `${fileId}.mp4`);
}

export async function saveStreamToFile(stream: NodeJS.ReadableStream, filePath: string): Promise<void> {
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  const writeStream = fs.createWriteStream(filePath);

  return new Promise((resolve, reject) => {
    stream.pipe(writeStream);
    stream.on("error", reject);
    writeStream.on("error", reject);
    writeStream.on("finish", resolve);
  });
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.promises.access(filePath, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

export async function deleteFileIfExists(filePath: string): Promise<void> {
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // ignore
  }
}

