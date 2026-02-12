import fs from "node:fs";
import { FastifyInstance } from "fastify";
import { fileExists, getOutputPathForFileId } from "../storageService";

export async function filesRoutes(app: FastifyInstance): Promise<void> {
  app.get("/files/:fileId", async (request, reply) => {
    const { fileId } = request.params as { fileId: string };
    const outputPath = getOutputPathForFileId(fileId);

    if (!(await fileExists(outputPath))) {
      return reply.status(404).send({
        ok: false,
        errorCode: "FILE_NOT_FOUND",
        message: "Arquivo não encontrado.",
      });
    }

    const stream = fs.createReadStream(outputPath);
    reply.header("Content-Type", "video/mp4");
    reply.header("Content-Disposition", `attachment; filename="${fileId}.mp4"`);
    return reply.send(stream);
  });
}

