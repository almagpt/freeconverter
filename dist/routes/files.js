"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.filesRoutes = filesRoutes;
const node_fs_1 = __importDefault(require("node:fs"));
const storageService_1 = require("../storageService");
async function filesRoutes(app) {
    app.get("/files/:fileId", async (request, reply) => {
        const { fileId } = request.params;
        const outputPath = (0, storageService_1.getOutputPathForFileId)(fileId);
        if (!(await (0, storageService_1.fileExists)(outputPath))) {
            return reply.status(404).send({
                ok: false,
                errorCode: "FILE_NOT_FOUND",
                message: "Arquivo não encontrado.",
            });
        }
        const stream = node_fs_1.default.createReadStream(outputPath);
        reply.header("Content-Type", "video/mp4");
        reply.header("Content-Disposition", `attachment; filename="${fileId}.mp4"`);
        return reply.send(stream);
    });
}
//# sourceMappingURL=files.js.map