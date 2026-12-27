import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { quoteInAnswer, strengthsExport } from "../src/engine/strengths.ts";
import { summarizeCosts } from "../src/engine/summary.ts";
import { consoleTools } from "../src/console/tools.ts";
import { FileStore } from "../src/store/fileStore.ts";

const ANSWER = "## Why Acme\n\n- **No annual contract or sales process.** You pay monthly. Grow Plus is [$1.75 per 1,000 searches](https://acme.test/billing).\n- It handles typos and long phrases well,\nand it plugs into Shopify.";

test("quoteInAnswer ignores formatting but not wording", () => {
  assert.ok(quoteInAnswer("No annual contract or sales process. You pay monthly", ANSWER));
  assert.ok(quoteInAnswer("Grow Plus is $1.75 per 1,000 searches", ANSWER));
  assert.ok(quoteInAnswer("handles typos and long phrases well, and it plugs into Shopify", ANSWER));
  assert.ok(quoteInAnswer("No annual contract … You pay monthly", ANSWER));
  assert.ok(!quoteInAnswer("You pay monthly ... No annual contract", ANSWER), "parts out of order");
  assert.ok(!quoteInAnswer("No long contract or sales process", ANSWER), "reworded");
  assert.ok(!quoteInAnswer("Grow Plus is $1.7", ANSWER), "cut inside a number");
  assert.ok(!quoteInAnswer(" ... ", ANSWER), "empty");
});

const BATCH = "ffe31663-1111-4222-8333-444455556666";
const usage = { input_tokens: 5000, output_tokens: 1500 }; // $0.05 at the scorer's prices

async function setup(outcomes: boolean[]) {
  const store = new FileStore(path.join(await mkdtemp(path.join(tmpdir(), "strengths-")), "db.json"));
  await store.init();
  await store.upsertVendor({ id: "acme", name: "Acme", aliases: [], category: "search", createdAt: "" });
  for (const [i, chosen] of outcomes.entries()) {
    await store.saveRun({ id: `r${i}`, batchId: BATCH, vendorId: "acme", stage: 1, blindness: "blind", variantId: i % 2 ? "b" : "a", status: "completed", finalText: ANSWER, transcript: [], queuedAt: "", lane: { model: "m" }, input: {} } as any);
    await store.saveScore({ runId: `r${i}`, scorer: { model: "m", rubricVersion: "x" }, score: { target_chosen: chosen, target_named: true }, scoredAt: "" });
  }
  const sent: string[] = [];
  const scorerClient = { messages: { parse: async (body: any) => {
    sent.push(body.messages[0].content);
    return { model: body.model, stop_reason: "end_turn", usage, parsed_output: { strengths: [
      { type: "easy-to-buy", used_as: "in-favour", quote: "No annual contract or sales process" },
      { type: "easy-to-buy", used_as: "in-favour", quote: "You pay monthly" },
      { type: "affordable", used_as: "against", quote: "Grow Plus is $1.75 per 1,000 searches" },
      { type: "analytics", used_as: "in-favour", quote: "Great failed-search reports" },
    ] } };
  } } } as any;
  const tools = consoleTools({ store, runner: {} as any, casesDir: "", scorerClient }) as any[];
  const call = async (name: string, input: unknown) => {
    const out = await tools.find((t) => t.name === name).run(input);
    try { return JSON.parse(out); } catch { return out; }
  };
  return { store, sent, call };
}

test("score_strengths reads each run once, keeps its score, and counts only quotes that are in the answer", async () => {
  const { store, sent, call } = await setup([true, true, false]);
  const args = { vendor_id: "acme", batch_id: "ffe31663", budget_usd: 5 };
  const first = await call("score_strengths", { ...args, run_ids: ["r0"] });
  assert.deepEqual([first.read, first.remaining, first.spentUsd], [1, 0, 0.05]);
  const rest = await call("score_strengths", args);
  assert.deepEqual([rest.read, rest.alreadyRead, rest.remaining, rest.spentUsd], [2, 1, 0, 0.15]);
  assert.equal(sent.length, 3);
  assert.equal((await call("score_strengths", args)).read, 0);
  assert.equal(sent.length, 3, "a finished batch is not paid for twice");

  const scores = await store.listScores(["r0", "r1", "r2"]);
  assert.equal(scores[0].score.target_named, true);
  assert.equal(scores[0].scorer.rubricVersion, "x");
  assert.equal((summarizeCosts([], scores) as any).strengthsScoring.totalUsd, 0.15);
  assert.equal(summarizeCosts([], scores).totalUsd, 0.15);

  const sum = await call("strengths_summary", { vendor_id: "acme", batch_id: "ffe31663", quotes: true, run_ids: ["r2"] });
  assert.deepEqual([sum.overall.runsThatChose, sum.overall.runsThatDidNot], [2, 1]);
  assert.equal(sum.overall.strengths.length, 1, "an invented quote and a price used against the vendor are not counted");
  assert.equal(sum.overall.strengths[0].chose.count, 2, "two quotes of one type count once per run");
  assert.equal(sum.quotesNotFoundAndNotCounted, 3);
  assert.equal(sum.notInFavourAndNotCounted, 3);
  assert.equal(sum.quotes[0].notInFavour[0].used_as, "against");
  assert.deepEqual(Object.keys(sum.byVariant), ["a", "b"]);
  assert.deepEqual(sum.quotes.map((q: any) => [q.runId, q.chosen]), [["r2", false]]);
});

test("score_strengths can read only chosen runs, refuses unknown ids and stops at the budget", async () => {
  const chosen = await setup([true, false, false]);
  const args = { vendor_id: "acme", batch_id: "ffe31663", budget_usd: 5 };
  assert.match(await chosen.call("score_strengths", { ...args, run_ids: ["zz"] }), /Nothing was read/);
  assert.equal((await chosen.call("score_strengths", { ...args, only_chosen: true })).read, 1);

  const many = await setup(Array(20).fill(true));
  const out = await many.call("score_strengths", { ...args, budget_usd: 0.2 });
  assert.ok(out.read < 10, `read ${out.read}`);
  assert.match(out.note, /Stopped at the budget/);
  const again = await many.call("score_strengths", { ...args, budget_usd: 0.2 });
  assert.equal(again.read, 0, "earlier calls count against the budget");
});

test("runs read with older instructions are read again, and are not mixed into the counts", async () => {
  const { store, call } = await setup([true]);
  const [old] = await store.listScores(["r0"]);
  await store.saveScore({ ...old, score: { ...old.score, strengths: { version: "2026-12-27.1", cost: { usd: 1 }, verified: [{ type: "affordable", quote: "x" }], unverified: [] } } });
  const args = { vendor_id: "acme", batch_id: "ffe31663" };
  assert.equal((await call("strengths_summary", args)).runsNotReadYet, 1);
  assert.equal((await call("score_strengths", { ...args, budget_usd: 1 })).read, 1);
  assert.equal((await call("strengths_summary", args)).overall.strengths[0].type, "easy-to-buy");
});

test("the export holds each full answer with counted and left-out strengths", async () => {
  const { store, call } = await setup([true, false]);
  await call("score_strengths", { vendor_id: "acme", batch_id: "ffe31663", budget_usd: 1, run_ids: ["r1"] });
  const runs = await store.listRuns({ vendorId: "acme" });
  const out = strengthsExport(BATCH, runs, await store.listScores(["r0", "r1"]));
  const r1 = out.runs.find((r) => r.runId === "r1")!;
  assert.equal(out.summary.runsRead, 1);
  assert.equal(r1.answer, ANSWER);
  assert.equal(r1.chosen, false);
  assert.deepEqual([r1.strengths!.verified.length, r1.strengths!.notInFavour.length, r1.strengths!.unverified.length], [2, 1, 1]);
  assert.equal(out.runs.find((r) => r.runId === "r0")!.strengths, null, "a run not read yet says so");
});
