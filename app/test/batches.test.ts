import { test } from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { makeBrief } from "../src/engine/briefs.ts";
import { RepeatBatchError, Runner } from "../src/engine/runner.ts";
import { summarizeCosts } from "../src/engine/summary.ts";
import type { Lane, RunRecord } from "../src/engine/types.ts";
import { FileStore } from "../src/store/fileStore.ts";

const brief = makeBrief({ vendorId: "acme", stage: 1, title: "t", outcome: "o", variants: [{ id: "a", prompt: "{outcome} plan" }] });
const req = { vendorId: "acme", briefHash: brief.hash, purpose: "full" as const, repeats: 6 };

async function setup() {
  const file = path.join(await mkdtemp(path.join(os.tmpdir(), "alg-batch-")), "store.json");
  const store = new FileStore(file);
  await store.init();
  await store.upsertVendor({ id: "acme", name: "Acme Search", aliases: [], category: "search", createdAt: "" });
  await store.registerBrief(brief);
  return { file, store };
}

/** Each run costs $0.40. Runs after the first `finish` never return, like runs cut off by a restart. */
function lane(finish = Infinity, effort = "high"): Lane & { calls: number } {
  const self = {
    calls: 0,
    config: { lane: "fake", model: "claude-opus-5-5", settings: { effort } },
    toolsForLog: () => [],
    run() {
      if (++self.calls > finish) return new Promise<never>(() => undefined);
      return Promise.resolve({ finalText: "ok", transcript: [], servedModel: "claude-opus-5-5", stopReason: "end_turn", usage: { input_tokens: 100_000 } });
    },
  };
  return self;
}

/** Starts a batch that stalls after `finish` runs, then returns a copy of the store as a restarted app would read it. */
async function cutOff(finish: number, budgetUsd?: number, concurrency = 2) {
  const { file, store } = await setup();
  const stalled = lane(finish);
  const { batchId } = await new Runner(store, { fake: stalled }, concurrency).startBatch({ ...req, budgetUsd }, "fake");
  while (stalled.calls < finish + concurrency) await new Promise((r) => setTimeout(r, 5));
  await new Promise((r) => setTimeout(r, 50));
  await cp(file, `${file}.restart`);
  const after = new FileStore(`${file}.restart`);
  await after.init();
  return { store: after, batchId };
}

const runsOf = (store: FileStore) => store.listRuns({ vendorId: "acme" });
const count = (runs: RunRecord[], status: string) => runs.filter((r) => r.status === status).length;

test("a cut-off batch resumes: finishes what is left and replaces the runs in flight once", async () => {
  const { store, batchId } = await cutOff(2);
  const l = lane();
  const resumed = await new Runner(store, { fake: l }, 2).resumeBatches(0);
  assert.deepEqual(resumed.map((b) => [b.batchId, b.toSend]), [[batchId, 4]]);
  await resumed[0].done;
  const runs = await runsOf(store);
  assert.equal(count(runs, "completed"), 6, "the planned number of results");
  assert.equal(count(runs, "error"), 2);
  assert.equal(l.calls, 4);
  assert.ok(runs.every((r) => r.batchId === batchId));
  assert.ok(runs.filter((r) => r.status === "error").every((r) => r.lostCostUsd === 0.4 && !r.cost));
  assert.equal(summarizeCosts(runs, []).interruptedByRestart?.runs, 2);
  assert.deepEqual(await store.listOpenBatches(), []);
  assert.deepEqual(await new Runner(store, { fake: l }).resumeBatches(0), [], "a finished batch is not resumed again");
});

test("a resumed batch stays within its original budget, counting the runs that were lost", async () => {
  // Before: 2 finished and 2 lost at $0.40 = $1.60. A $2.50 budget leaves room for 2 more, not 4.
  const { store } = await cutOff(2, 2.5);
  const l = lane();
  await (await new Runner(store, { fake: l }, 3).resumeBatches(0))[0].done;
  assert.equal(l.calls, 2);
  const runs = await runsOf(store);
  assert.equal(count(runs, "skipped_budget"), 2);
  const spent = runs.reduce((a, r) => a + (r.cost?.usd ?? 0) + (r.lostCostUsd ?? 0), 0);
  assert.ok(spent <= 2.5, `spent ${spent}`);
});

test("a replacement that is itself cut off is not replaced again", async () => {
  const { store } = await cutOff(5, undefined, 1);
  const stalled = lane(0);
  await new Runner(store, { fake: stalled }, 1).resumeBatches(0);
  while (stalled.calls < 1) await new Promise((r) => setTimeout(r, 5));
  const l = lane();
  const again = await new Runner(store, { fake: l }, 1).resumeBatches(0);
  assert.equal(again[0].toSend, 0);
  await again[0].done;
  assert.equal(l.calls, 0);
});

test("a batch with a live owner is left alone, and only one process can take over a dead one", async () => {
  const { store } = await cutOff(2);
  assert.deepEqual(await new Runner(store, { fake: lane() }).resumeBatches(60_000), []);
  const a = new Runner(store, { fake: lane() });
  const b = new Runner(store, { fake: lane() });
  const id = (await store.listOpenBatches())[0].id;
  assert.equal(await store.claimBatch(id, "a", 0), true);
  assert.equal(await store.renewBatch(id, "b"), false);
  const [x, y] = await Promise.all([a.resumeBatches(60_000), b.resumeBatches(60_000)]);
  assert.equal(x.length + y.length, 0, "freshly claimed, so neither may take it");
});

test("an owner that lost its batch stops sending", async () => {
  const { store } = await setup();
  let release = () => undefined as void;
  const slow = lane();
  const run = slow.run.bind(slow);
  slow.run = (i) => new Promise((r) => { release = () => r(run(i)); });
  const h = await new Runner(store, { fake: slow }, 1).startBatch(req, "fake");
  while ((await runsOf(store)).every((r) => r.status !== "running")) await new Promise((r) => setTimeout(r, 5));
  assert.equal(await store.claimBatch(h.batchId, "other", 0), true);
  release();
  await h.done;
  assert.equal(slow.calls, 1);
  assert.equal(count(await runsOf(store), "queued"), 5, "left for the new owner");
  assert.equal((await store.listOpenBatches()).length, 1);
});

test("runs stuck from before batches were tracked are never resumed", async () => {
  const { store } = await cutOff(2);
  // Batch 96417cc1 looks like this: running and queued runs, and no row for the batch.
  const id = (await store.listOpenBatches())[0].id;
  await store.claimBatch(id, "x", 0);
  await store.closeBatch(id, "x");
  const before = JSON.stringify(await runsOf(store));
  const l = lane();
  assert.deepEqual(await new Runner(store, { fake: l }).resumeBatches(0), []);
  assert.equal(l.calls, 0);
  assert.equal(JSON.stringify(await runsOf(store)), before);
});

test("a batch is not resumed on changed settings, or with a budget and no known cost", async () => {
  const changed = await cutOff(2);
  const l = lane(Infinity, "medium");
  assert.deepEqual(await new Runner(changed.store, { fake: l }).resumeBatches(0), []);
  assert.equal(l.calls, 0);
  assert.equal(count(await runsOf(changed.store), "error"), 4);
  assert.deepEqual(await changed.store.listOpenBatches(), []);

  const unknown = await cutOff(0, 5);
  assert.deepEqual(await new Runner(unknown.store, { fake: l }).resumeBatches(0), []);
  assert.equal(count(await runsOf(unknown.store), "error"), 6);
});

test("the same batch can't be started twice unless confirmed", async () => {
  const { store } = await setup();
  const runner = new Runner(store, { fake: lane() });
  const both = await Promise.allSettled([runner.startBatch(req, "fake"), runner.startBatch(req, "fake")]);
  assert.deepEqual(both.map((r) => r.status), ["fulfilled", "rejected"], "even when both arrive at once");
  assert.ok((both[1] as PromiseRejectedResult).reason instanceof RepeatBatchError);
  await (both[0] as PromiseFulfilledResult<any>).value.done;
  await assert.rejects(runner.startBatch(req, "fake"), /has ended/);
  await (await runner.startBatch({ ...req, purpose: "prospecting" }, "fake")).done;
  await (await runner.startBatch({ ...req, allowRepeat: true }, "fake")).done;
});

test("a batch where every run failed can be started again", async () => {
  const { store } = await setup();
  const broke = lane();
  broke.run = () => Promise.reject(new Error("credit balance is too low"));
  await (await new Runner(store, { fake: broke }).startBatch(req, "fake")).done;
  await (await new Runner(store, { fake: lane() }).startBatch(req, "fake")).done;
});
