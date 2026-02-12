"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobStore = void 0;
class JobStore {
    constructor() {
        this.jobs = new Map();
    }
    createJob(id) {
        const now = new Date();
        const job = {
            id,
            status: "queued",
            createdAt: now,
            updatedAt: now,
        };
        this.jobs.set(id, job);
        return job;
    }
    getJob(id) {
        return this.jobs.get(id);
    }
    updateJob(id, patch) {
        const existing = this.jobs.get(id);
        if (!existing)
            return undefined;
        const updated = {
            ...existing,
            ...patch,
            updatedAt: new Date(),
        };
        this.jobs.set(id, updated);
        return updated;
    }
    getNextQueued() {
        for (const job of this.jobs.values()) {
            if (job.status === "queued") {
                return job;
            }
        }
        return undefined;
    }
}
exports.JobStore = JobStore;
//# sourceMappingURL=jobStore.js.map