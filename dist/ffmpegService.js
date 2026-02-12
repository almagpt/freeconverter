"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FfmpegError = void 0;
exports.convertToMp4H264 = convertToMp4H264;
const node_child_process_1 = require("node:child_process");
const ffmpeg_1 = __importDefault(require("@ffmpeg-installer/ffmpeg"));
class FfmpegError extends Error {
    constructor(message, code) {
        super(message);
        this.code = code;
    }
}
exports.FfmpegError = FfmpegError;
async function convertToMp4H264(inputPath, outputPath) {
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
    await new Promise((resolve, reject) => {
        const proc = (0, node_child_process_1.spawn)(ffmpeg_1.default.path, args, {
            stdio: ["ignore", "inherit", "inherit"],
        });
        proc.on("error", (err) => {
            reject(new FfmpegError(`Erro ao iniciar ffmpeg: ${err.message}`));
        });
        proc.on("close", (code) => {
            if (code === 0) {
                resolve();
            }
            else {
                reject(new FfmpegError(`ffmpeg terminou com código ${code}`, code));
            }
        });
    });
}
//# sourceMappingURL=ffmpegService.js.map