import dotenv from "dotenv";
import path from "node:path";

dotenv.config();

const ROOT_DIR = process.cwd();

export const config = {
  port: Number(process.env.PORT) || 3333,
  host: process.env.HOST || "0.0.0.0",
  storage: {
    inputDir: path.join(ROOT_DIR, "storage", "input"),
    outputDir: path.join(ROOT_DIR, "storage", "output"),
  },
};

