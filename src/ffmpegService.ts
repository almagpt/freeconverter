import { spawn } from "node:child_process";
import ffmpeg from "@ffmpeg-installer/ffmpeg";

export class FfmpegError extends Error {
  constructor(message: string, public readonly code?: number | null) {
    super(message);
  }
}

export async function convertToMp4H264(inputPath: string, outputPath: string): Promise<void> {
  const args = [
    "-y",
    "-i",
    inputPath,
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    outputPath,
  ];

  await new Promise<void>((resolve, reject) => {
    const proc = spawn(ffmpeg.path, args, {
      stdio: ["ignore", "inherit", "inherit"],
    });

    proc.on("error", (err) => {
      reject(new FfmpegError(`Erro ao iniciar ffmpeg: ${err.message}`));
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new FfmpegError(`ffmpeg terminou com código ${code}`, code));
      }
    });
  });
}

