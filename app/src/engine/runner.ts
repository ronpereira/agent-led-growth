import { randomUUID } from "node:crypto";
import { checkForLeaks } from "./leakCheck.js";
import { buildRunInput } from "./inputs.js";
import { costFromUsage } from "./cost.js";
import type { Brief, Lane, RunPurpose, RunRecord, Vendor } from "./types.js";
import { STAGE_BLINDNESS } from "./types.js";
import type { Store } from "../store/store.js";

export interface BatchRequest {
  vendorId: string;
  briefHash: string;
  /** Prospecting (a cheap first look) or full (what a readout is built on). */
  purpose: RunPurpose;
  /** Run every variant this many times. */
  repeats: number;
  /** Optional subset of variant ids. */
  variantIds?: string[];
}

export interface BatchHandle {
  runIds: string[];
  done: Promise<RunRecord[]>;
}

/**
 * Queues and executes a batch of runs. Every run gets freshly built input and a fresh lane
 * call. Stage 1 runs are leak-checked against the vendor's name and aliases (prompt, system
 * text and tool configuration); a run that fails the check is recorded and never sent.
 */
export class Runner {
  constructor(
    private store: Store,
    private lanes: Record<string, Lane>,
    private concurrency = 3,
  ) {}

  laneNames() {
    return Object.keys(this.lanes);
  }

  /** Each lane with its model, settings and the other names it answers to. */
  describeLanes() {
    return Object.entries(this.lanes).map(([name, lane]) => ({
      name,
      description: lane.description ?? "",
      model: lane.config.model,
      settings: lane.config.settings,
      alsoCalled: lane.aliases ?? [],
    }));
  }

  /** The lane's real name, from its name or one of its aliases (case and spacing ignored), or null. */
  resolveLane(name: string): string | null {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const want = norm(name);
    for (const [key, lane] of Object.entries(this.lanes)) {
      if (norm(key) === want || (lane.aliases ?? []).some((a) => norm(a) === want)) return key;
    }
    return null;
  }

  async startBatch(req: BatchRequest, laneName: string): Promise<BatchHandle> {
    const resolved = this.resolveLane(laneName);
    const lane = resolved ? this.lanes[resolved] : undefined;
    if (!lane) throw new Error(`Unknown lane ${laneName}. Known: ${this.laneNames().join(", ")}`);
    const brief = await this.store.getBrief(req.briefHash);
    if (!brief) throw new Error(`No registered brief ${req.briefHash}.`);
    if (brief.vendorId !== req.vendorId) throw new Error("Brief belongs to another vendor.");
    const vendor = await this.store.getVendor(req.vendorId);
    if (!vendor) throw new Error(`No vendor ${req.vendorId}.`);
    if (req.purpose !== "prospecting" && req.purpose !== "full") throw new Error("purpose must be prospecting or full.");
    if (!Number.isInteger(req.repeats) || req.repeats < 1 || req.repeats > 50) throw new Error("repeats must be 1 to 50.");

    const variants = brief.variants.filter((v) => !req.variantIds || req.variantIds.includes(v.id));
    if (variants.length === 0) throw new Error("No matching variants.");

    const records: RunRecord[] = [];
    for (const variant of variants) {
      for (let i = 0; i < req.repeats; i++) {
        const input = buildRunInput(brief, variant, vendor, lane.toolsForLog());
        const record: RunRecord = {
          id: randomUUID(),
          purpose: req.purpose,
          vendorId: vendor.id,
          briefHash: brief.hash,
          stage: brief.stage,
          blindness: STAGE_BLINDNESS[brief.stage],
          variantId: variant.id,
          repeatIndex: i,
          lane: lane.config,
          status: "queued",
          input,
          leakCheck: null,
          finalText: null,
          transcript: [],
          servedModel: null,
          stopReason: null,
          usage: null,
          cost: null,
          error: null,
          queuedAt: new Date().toISOString(),
          startedAt: null,
          finishedAt: null,
        };
        if (brief.stage === 1) {
          record.leakCheck = checkForLeaks(input, vendor, { laneSettings: lane.config.settings });
          if (!record.leakCheck.passed) {
            record.status = "rejected_leak";
            record.finishedAt = record.queuedAt;
          }
        }
        await this.store.saveRun(record);
        records.push(record);
      }
    }

    const done = this.execute(records.filter((r) => r.status === "queued"), lane, brief, vendor).then(() =>
      Promise.all(records.map(async (r) => (await this.store.getRun(r.id)) ?? r)),
    );
    return { runIds: records.map((r) => r.id), done };
  }

  private async execute(queue: RunRecord[], lane: Lane, _brief: Brief, _vendor: Vendor) {
    let next = 0;
    const worker = async () => {
      while (next < queue.length) {
        const record = queue[next++];
        record.status = "running";
        record.startedAt = new Date().toISOString();
        await this.store.saveRun(record);
        try {
          const result = await lane.run(record.input);
          record.finalText = result.finalText;
          record.transcript = result.transcript;
          record.servedModel = result.servedModel;
          record.stopReason = result.stopReason;
          record.usage = result.usage;
          record.cost = costFromUsage(result.usage, result.servedModel || lane.config.model);
          record.status = result.stopReason === "refusal" ? "refused" : "completed";
        } catch (err) {
          record.status = "error";
          record.error = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        }
        record.finishedAt = new Date().toISOString();
        await this.store.saveRun(record);
      }
    };
    await Promise.all(Array.from({ length: Math.min(this.concurrency, queue.length) }, worker));
  }
}
