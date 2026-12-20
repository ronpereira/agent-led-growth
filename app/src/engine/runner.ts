import { randomUUID } from "node:crypto";
import { checkForLeaks } from "./leakCheck.js";
import { buildRunInput, shuffled } from "./inputs.js";
import { costFromUsage } from "./cost.js";
import type { Lane, RunPurpose, RunRecord } from "./types.js";
import { STAGE_BLINDNESS } from "./types.js";
import type { Store } from "../store/store.js";

export interface BatchRequest {
  vendorId: string;
  briefHash: string;
  /** Prospecting (a cheap first look) or full (what a readout is built on). */
  purpose: RunPurpose;
  /** Run every variant this many times. */
  repeats: number;
  /** Per-variant repeats that override `repeats`, such as more runs for a shared baseline cell. */
  repeatsByVariant?: Record<string, number>;
  /** Optional subset of variant ids. */
  variantIds?: string[];
  /**
   * Run in random order across variants and repeats, so changes on the web during the batch
   * spread evenly over every cell. Default true.
   */
  interleave?: boolean;
  /**
   * Stop sending runs once this much (US dollars at list prices) has been spent in the batch.
   * Runs not sent are recorded as skipped_budget. Runs already in flight finish, so the
   * batch can go over by up to the cost of the runs running at that moment.
   */
  budgetUsd?: number;
}

export interface BatchHandle {
  batchId: string;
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
    private random: () => number = Math.random,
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
    for (const [id, n] of Object.entries(req.repeatsByVariant ?? {}))
      if (!Number.isInteger(n) || n < 1 || n > 50) throw new Error(`repeats for ${id} must be 1 to 50.`);
    if (req.budgetUsd !== undefined && !(req.budgetUsd > 0)) throw new Error("budgetUsd must be more than 0.");
    const batchId = randomUUID();

    const variants = brief.variants.filter((v) => !req.variantIds || req.variantIds.includes(v.id));
    if (variants.length === 0) throw new Error("No matching variants.");

    const records: RunRecord[] = [];
    for (const variant of variants) {
      const repeats = req.repeatsByVariant?.[variant.id] ?? req.repeats;
      for (let i = 0; i < repeats; i++) {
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
          batchId,
          ...(variant.factors ? { factors: variant.factors } : {}),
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

    let queue = records.filter((r) => r.status === "queued");
    if (req.interleave !== false) queue = shuffled(queue, this.random);
    const done = this.execute(queue, lane, req.budgetUsd).then(() =>
      Promise.all(records.map(async (r) => (await this.store.getRun(r.id)) ?? r)),
    );
    return { batchId, runIds: records.map((r) => r.id), done };
  }

  private async execute(queue: RunRecord[], lane: Lane, budgetUsd?: number) {
    let next = 0;
    let spent = 0;
    let finished = 0;
    let running = 0;
    /** Spent so far plus what the runs in flight are expected to cost, at the mean so far. */
    const committed = () => spent + (finished ? (spent / finished) * running : 0);
    const worker = async () => {
      while (next < queue.length) {
        if (budgetUsd !== undefined && committed() >= budgetUsd) {
          while (next < queue.length) {
            const skipped = queue[next++];
            skipped.status = "skipped_budget";
            skipped.finishedAt = new Date().toISOString();
            await this.store.saveRun(skipped);
          }
          return;
        }
        const record = queue[next++];
        running++;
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
        running--;
        finished++;
        spent += record.cost?.usd ?? 0;
        await this.store.saveRun(record);
      }
    };
    await Promise.all(Array.from({ length: Math.min(this.concurrency, queue.length) }, worker));
  }
}
