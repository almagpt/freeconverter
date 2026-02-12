"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const node_path_1 = __importDefault(require("node:path"));
dotenv_1.default.config();
const ROOT_DIR = process.cwd();
exports.config = {
    port: Number(process.env.PORT) || 3333,
    host: process.env.HOST || "0.0.0.0",
    storage: {
        inputDir: node_path_1.default.join(ROOT_DIR, "storage", "input"),
        outputDir: node_path_1.default.join(ROOT_DIR, "storage", "output"),
    },
};
//# sourceMappingURL=config.js.map