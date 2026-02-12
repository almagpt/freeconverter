export type JobStatus = "queued" | "processing" | "done" | "error";

export interface Job {
  id: string;
  status: JobStatus;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class JobStore {
  private jobs = new Map<string, Job>();

  createJob(id: string): Job {
    const now = new Date();
    const job: Job = {
      id,
      status: "queued",
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  getJob(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  updateJob(id: string, patch: Partial<Omit<Job, "id" | "createdAt">>): Job | undefined {
    const existing = this.jobs.get(id);
    if (!existing) return undefined;
    const updated: Job = {
      ...existing,
      ...patch,
      updatedAt: new Date(),
    };
    this.jobs.set(id, updated);
    return updated;
  }

  getNextQueued(): Job | undefined {
    for (const job of this.jobs.values()) {
      if (job.status === "queued") {
        return job;
      }
    }
    return undefined;
  }
}

