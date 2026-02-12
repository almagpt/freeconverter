"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInputPathForJob = getInputPathForJob;
exports.getOutputPathForJob = getOutputPathForJob;
exports.getOutputPathForFileId = getOutputPathForFileId;
exports.saveStreamToFile = saveStreamToFile;
exports.fileExists = fileExists;
exports.deleteFileIfExists = deleteFileIfExists;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const config_1 = require("./config");
async function ensureDir(dir) {
    await node_fs_1.default.promises.mkdir(dir, { recursive: true });
}
async function getInputPathForJob(jobId) {
    const dir = config_1.config.storage.inputDir;
    await ensureDir(dir);
    return node_path_1.default.join(dir, jobId);
}
async function getOutputPathForJob(jobId) {
    const dir = config_1.config.storage.outputDir;
    await ensureDir(dir);
    return node_path_1.default.join(dir, `${jobId}.mp4`);
}
function getOutputPathForFileId(fileId) {
    return node_path_1.default.join(config_1.config.storage.outputDir, `${fileId}.mp4`);
}
async function saveStreamToFile(stream, filePath) {
    await node_fs_1.default.promises.mkdir(node_path_1.default.dirname(filePath), { recursive: true });
    const writeStream = node_fs_1.default.createWriteStream(filePath);
    return new Promise((resolve, reject) => {
        stream.pipe(writeStream);
        stream.on("error", reject);
        writeStream.on("error", reject);
        writeStream.on("finish", resolve);
    });
}
async function fileExists(filePath) {
    try {
        await node_fs_1.default.promises.access(filePath, node_fs_1.default.constants.F_OK);
        return true;
    }
    catch {
        return false;
    }
}
async function deleteFileIfExists(filePath) {
    try {
        await node_fs_1.default.promises.unlink(filePath);
    }
    catch {
        // ignore
    }
}
//# sourceMappingURL=storageService.js.map