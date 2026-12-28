import { randomUUID } from "node:crypto";
import { checkForLeaks } from "./leakCheck.js";
import { buildRunInput, shuffled } from "./inputs.js";
import { canonicalJson } from "./canonical.js";
import { costFromUsage } from "./cost.js";
import { type Arm, ARMS, WHATIF_FACTOR } from "./whatif.js";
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
  /** Start even though the same brief, lane and purpose was started in the last day. */
  allowRepeat?: boolean;
}

/** How often a batch's owner says it is alive, and how long a silence means it is gone. */
const HEARTBEAT_MS = 30_000;
const STALE_MS = 180_000;
const REPEAT_WINDOW_MS = 24 * 3600_000;

/** The same batch is still open or was started in the last day. Nothing was started. */
export class RepeatBatchError extends Error {}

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
  /** Identifies this process as the owner of the batches it runs. */
  private owner = randomUUID();
  private starting: Promise<unknown> = Promise.resolve();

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

  /** One start at a time, so two copies of the same request can't both pass the repeat check. */
  startBatch(req: BatchRequest, laneName: string): Promise<BatchHandle> {
    const start = this.starting.then(() => this.start(req, laneName));
    this.starting = start.catch(() => undefined);
    return start;
  }

  /** The most recent batch this request would repeat, or null. Batches where nothing worked don't count. */
  private async repeatOf(req: BatchRequest, laneName: string) {
    const open = new Set((await this.store.listOpenBatches()).map((b) => b.id));
    const since = new Date(Date.now() - REPEAT_WINDOW_MS).toISOString();
    const runs = (await this.store.listRuns({ vendorId: req.vendorId, briefHash: req.briefHash })).filter(
      (r) => r.batchId && r.purpose === req.purpose && r.lane.lane === laneName && (!req.variantIds || req.variantIds.includes(r.variantId))
        && (open.has(r.batchId) || (r.queuedAt >= since && r.status !== "error" && r.status !== "rejected_leak")),
    );
    const last = runs.sort((a, b) => b.queuedAt.localeCompare(a.queuedAt))[0];
    return last ? { batchId: last.batchId!, startedAt: last.queuedAt, open: open.has(last.batchId!) } : null;
  }

  private async start(req: BatchRequest, laneName: string): Promise<BatchHandle> {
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
    const repeat = req.allowRepeat ? null : await this.repeatOf(req, lane.config.lane);
    if (repeat) {
      throw new RepeatBatchError(
        `Not started: batch ${repeat.batchId} has the same brief, lane and purpose, was started at ${repeat.startedAt} and ${repeat.open ? "is still running" : "has ended"}.`,
      );
    }
    const batchId = randomUUID();

    const variants = brief.variants.filter((v) => !req.variantIds || req.variantIds.includes(v.id));
    if (variants.length === 0) throw new Error("No matching variants.");

    if (lane.whatIf && lane.whatIf.vendorId !== vendor.id) {
      throw new Error(`${resolved} serves a draft page for ${lane.whatIf.vendorId}, so it can't run questions about ${vendor.id}.`);
    }
    // On an ordinary lane both sides would get the live page and be reported as a comparison.
    for (const v of variants) {
      const arm = v.factors?.[WHATIF_FACTOR];
      if (Boolean(arm) !== Boolean(lane.whatIf)) {
        throw new Error(arm ? `Variant ${v.id} is part of a simulated what-if, so it needs the what-if lane, not ${resolved}.` : `${resolved} only runs with-and-without experiments.`);
      }
      if (arm && !ARMS.includes(arm as Arm)) throw new Error(`Variant ${v.id}: ${arm} is not one of ${ARMS.join(", ")}.`);
    }

    const records: RunRecord[] = [];
    for (const variant of variants) {
      const repeats = req.repeatsByVariant?.[variant.id] ?? req.repeats;
      for (let i = 0; i < repeats; i++) {
        const input = buildRunInput(brief, variant, vendor, lane.toolsForLog());
        if (lane.whatIf) input.simulated = { arm: variant.factors![WHATIF_FACTOR] as Arm };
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
    // Recorded only once every run is saved: a batch cut off before this point sent nothing and is not resumed.
    await this.store.openBatch({ id: batchId, vendorId: vendor.id, briefHash: brief.hash, lane: resolved!, ...(req.budgetUsd !== undefined ? { budgetUsd: req.budgetUsd } : {}) }, this.owner);
    const done = this.execute(batchId, queue, lane, req.budgetUsd).then(() =>
      Promise.all(records.map(async (r) => (await this.store.getRun(r.id)) ?? r)),
    );
    return { batchId, runIds: records.map((r) => r.id), done };
  }

  /**
   * Picks up batches cut off by a restart: every open batch whose heartbeat has gone quiet. Runs
   * that were in flight are marked as interrupted, with an estimate of what they cost, and each is
   * replaced once. A batch never resumes on a lane whose model or settings have changed.
   * Returns the batches it resumed; `done` settles when their runs finish.
   */
  async resumeBatches(staleMs = STALE_MS): Promise<{ batchId: string; toSend: number; done: Promise<void> }[]> {
    const resumed = [];
    for (const batch of await this.store.listOpenBatches()) {
      if (!(await this.store.claimBatch(batch.id, this.owner, staleMs))) continue;
      const history = await this.store.listRuns({ vendorId: batch.vendorId, briefHash: batch.briefHash });
      const runs = history.filter((r) => r.batchId === batch.id);
      const lane = this.lanes[batch.lane];
      const same = lane && runs.every((r) => canonicalJson(r.lane) === canonicalJson(lane.config));

      // The most a run is known to have cost, so the budget is not overshot on an optimistic guess.
      const costs = (rs: RunRecord[]) => rs.flatMap((r) => (r.cost && !r.cost.unpriced ? [r.cost.usd] : []));
      const inBatch = costs(runs);
      const known = inBatch.length ? inBatch : costs(history.filter((r) => canonicalJson(r.lane) === canonicalJson(runs[0]?.lane)));
      const worstRun = known.length ? Math.max(...known) : undefined;

      const stop = !same
        ? "its lane's model or settings have changed since it started"
        : batch.budgetUsd !== undefined && worstRun === undefined
          ? "no run like it has a known cost, so it can't be kept within its budget"
          : null;

      const queue = runs.filter((r) => r.status === "queued");
      for (const cut of runs.filter((r) => r.status === "running")) {
        // The replacement is saved first: a crash between the two saves must not lose or repeat it.
        const existing = runs.some((r) => r.replaces === cut.id);
        if (!stop && !cut.replaces && !existing) {
          const again: RunRecord = { ...cut, id: randomUUID(), replaces: cut.id, status: "queued", queuedAt: new Date().toISOString(), startedAt: null };
          await this.store.saveRun(again);
          queue.push(again);
        }
        await this.store.saveRun({
          ...cut,
          status: "error",
          error: "Interrupted: the app restarted while this run was in flight.",
          ...(worstRun === undefined ? {} : { lostCostUsd: worstRun }),
          finishedAt: new Date().toISOString(),
        });
      }
      if (stop) {
        for (const r of queue) await this.store.saveRun({ ...r, status: "error", error: `Not sent: the batch was not resumed after a restart because ${stop}.`, finishedAt: new Date().toISOString() });
        await this.store.closeBatch(batch.id, this.owner);
        console.warn(`Batch ${batch.id} not resumed: ${stop}.`);
        continue;
      }
      const lost = runs.reduce((a, r) => a + (r.lostCostUsd ?? (r.status === "running" ? worstRun ?? 0 : 0)), 0);
      const spent = runs.reduce((a, r) => a + (r.cost?.usd ?? 0), 0) + lost;
      const done = this.execute(batch.id, shuffled(queue, this.random), lane, batch.budgetUsd, { spent, worstRun: worstRun ?? 0 });
      resumed.push({ batchId: batch.id, toSend: queue.length, done });
    }
    return resumed;
  }

  /**
   * Sends a batch's runs. `resumed` carries what the batch had spent before a restart; from then on
   * a run is only sent if the budget covers it and every run in flight at the highest cost seen.
   */
  private async execute(batchId: string, queue: RunRecord[], lane: Lane, budgetUsd?: number, resumed?: { spent: number; worstRun: number }) {
    let next = 0;
    let spent = resumed?.spent ?? 0;
    let worstRun = resumed?.worstRun ?? 0;
    let finished = 0;
    let running = 0;
    let stopped = false;
    /** Spent so far plus what the runs in flight are expected to cost, at the mean so far. */
    const committed = () => spent + (finished ? (spent / finished) * running : 0);
    const overBudget = () =>
      budgetUsd !== undefined && (resumed ? spent + worstRun * (running + 1) > budgetUsd : committed() >= budgetUsd);

    const heartbeat = setInterval(() => {
      this.store.renewBatch(batchId, this.owner).catch((err) => console.error(`Heartbeat for batch ${batchId} failed:`, err));
    }, HEARTBEAT_MS);
    heartbeat.unref();

    const worker = async () => {
      while (next < queue.length && !stopped) {
        // Another process has claimed the batch (this one was presumed dead), so it sends the rest.
        if (!(await this.store.renewBatch(batchId, this.owner))) { stopped = true; return; }
        // Everything from here to running++ is synchronous, so workers can't both take the last of the budget.
        if (stopped || next >= queue.length) return;
        if (overBudget()) {
          // A resumed batch may still afford a run once those in flight come in under the highest cost.
          if (resumed && running > 0) return;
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
        worstRun = Math.max(worstRun, record.cost?.usd ?? 0);
        await this.store.saveRun(record);
      }
    };

    try {
      // If one worker fails (the database is down, say), the others finish their run and stop. The
      // batch stays open, so it is resumed once its heartbeat has gone quiet.
      const results = await Promise.allSettled(
        Array.from({ length: Math.min(this.concurrency, queue.length) }, () => worker().catch((err) => { stopped = true; throw err; })),
      );
      const failed = results.find((r) => r.status === "rejected");
      if (failed) throw failed.reason;
      if (!stopped) await this.store.closeBatch(batchId, this.owner);
    } finally {
      clearInterval(heartbeat);
    }
  }
}
