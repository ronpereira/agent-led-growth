import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { makeBrief } from "../src/engine/briefs.ts";
import { chatOutcome } from "../src/engine/cases.ts";
import { buildRunInput } from "../src/engine/inputs.ts";
import { checkForLeaks } from "../src/engine/leakCheck.ts";
import { Runner } from "../src/engine/runner.ts";
import { difference, experimentResults, wilson } from "../src/engine/analysis.ts";
import { type Experiment, experimentBriefContent, experimentCells, experimentRepeats, experimentRunCount, experimentVariants, validateExperiment } from "../src/engine/experiments.ts";
import { researchDepth, toolLimit } from "../src/engine/evidence.ts";
import type { Lane, PromptVariant, RunRecord, Vendor } from "../src/engine/types.ts";
import { FileStore } from "../src/store/fileStore.ts";
import type { RunScore } from "../src/store/store.ts";

const CASE = path.join(import.meta.dirname, "..", "cases", "outdoor-gear-search", "v1");
const loadScreen = async () => JSON.parse(await readFile(path.join(CASE, "experiments", "s1-screen.json"), "utf8")) as Experiment;

const tiny: Experiment = {
  id: "tiny",
  stage: 1,
  title: "t",
  template: "Plan search. {factor:a} {factor:b}",
  design: "one-at-a-time",
  repeats: 2,
  budgetUsd: 5,
  factors: [
    { id: "a", question: "?", baseline: "off", levels: [{ id: "off", text: "" }, { id: "on", text: "Cost matters." }] },
    { id: "b", question: "?", baseline: "x", levels: [{ id: "x", text: "Buy?" }, { id: "y", text: "Build?" }, { id: "z", text: "How?" }] },
  ],
};

test("experiment cells: one at a time and full designs", () => {
  assert.deepEqual(experimentCells(tiny).map((c) => c.id), ["base", "a=on", "b=y", "b=z"]);
  assert.equal(experimentCells({ ...tiny, design: "full" }).length, 6);
  const v = experimentVariants(tiny);
  assert.equal(v[0].prompt, "Plan search. Buy?");
  assert.equal(v[1].prompt, "Plan search. Cost matters. Buy?");
  assert.deepEqual(v[2].factors, { a: "off", b: "y" });
});

test("experiment validation catches bad files", () => {
  assert.throws(() => validateExperiment({ ...tiny, template: "Plan search. {factor:a}" }), /no \{factor:b\}/);
  assert.throws(() => validateExperiment({ ...tiny, template: tiny.template + " {factor:c}" }), /unknown factors/);
  assert.throws(() => validateExperiment({ ...tiny, factors: [{ ...tiny.factors[0], baseline: "nope" }, tiny.factors[1]] }), /baseline/);
});

test("the s1-screen baseline is s1-short word for word, and no cell names Algolia", async () => {
  const exp = await loadScreen();
  validateExperiment(exp);
  const variants = JSON.parse(await readFile(path.join(CASE, "variants.json"), "utf8")) as Record<string, PromptVariant[]>;
  const s1short = variants["1"].find((v) => v.id === "s1-short")!;
  const cells = experimentVariants(exp);
  assert.equal(cells[0].prompt, s1short.prompt);
  assert.equal(cells.length, 10);
  // Load is stated as monthly volume plus peak, never as a peak alone.
  for (const l of exp.factors.find((f) => f.id === "load")!.levels.filter((l) => l.text)) assert.match(l.text, /a month/);
  // The shared baseline cell gets more runs: 16 + 9 cells x 8.
  assert.deepEqual(experimentRepeats(exp).byVariant, { base: 16 });
  assert.equal(experimentRunCount(exp), 16 + 9 * 8);
  assert.equal(experimentRunCount(exp, 2), 20);
  const algolia: Vendor = { id: "algolia", name: "Algolia", aliases: ["algolia.com", "DocSearch", "InstantSearch", "Agent Studio", "NeuralSearch"], category: "search", createdAt: "" };
  const brief = makeBrief(experimentBriefContent(exp, "algolia", await chatOutcome(CASE)));
  for (const v of brief.variants) {
    assert.equal(checkForLeaks(buildRunInput(brief, v, algolia, []), algolia, { title: brief.title }).passed, true, v.id);
    assert.doesNotMatch(v.prompt, /\{|\}|  /, v.id);
  }
  // A changed snippet must give a new brief.
  const changed = structuredClone(exp);
  changed.factors[0].levels[1].text += " Really.";
  assert.notEqual(makeBrief(experimentBriefContent(changed, "algolia", "")).hash, makeBrief(experimentBriefContent(exp, "algolia", "")).hash);
});

const vendor: Vendor = { id: "acme", name: "Acme Search", aliases: [], category: "search", createdAt: "" };

function fakeLane(costTokens = 100_000): Lane & { prompts: string[] } {
  const prompts: string[] = [];
  return {
    prompts,
    config: { lane: "fake", model: "claude-opus-5-5", settings: {} },
    toolsForLog: () => [],
    async run(input) {
      prompts.push(input.userPrompt);
      return { finalText: "ok", transcript: [], servedModel: "claude-opus-5-5", stopReason: "end_turn", usage: { input_tokens: costTokens, output_tokens: 0 } };
    },
  };
}

test("runner: interleaves cells, records factor levels, stops at the budget", async () => {
  const store = new FileStore(path.join(await mkdtemp(path.join(os.tmpdir(), "alg-exp-")), "store.json"));
  await store.init();
  await store.upsertVendor(vendor);
  const brief = makeBrief(experimentBriefContent(tiny, "acme", "o"));
  await store.registerBrief(brief);

  // Interleaved: with a fixed random source the order differs from cell order; every run carries its levels.
  const lane = fakeLane();
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const runner = new Runner(store, { fake: lane }, 1, random);
  const h = await runner.startBatch({ vendorId: "acme", briefHash: brief.hash, purpose: "prospecting", repeats: 3 }, "fake");
  const runs = await h.done;
  assert.equal(runs.length, 12);
  assert.ok(runs.every((r) => r.batchId === h.batchId && r.factors && r.status === "completed"));
  const blocked = experimentVariants(tiny).flatMap((v) => [v.prompt, v.prompt, v.prompt]);
  assert.notDeepEqual(lane.prompts, blocked);

  // Budget: each run costs $0.40 (100k input tokens at $4 per million); a $1 budget sends 3 with one worker.
  const h2 = await new Runner(store, { fake: fakeLane() }, 1).startBatch({ vendorId: "acme", briefHash: brief.hash, purpose: "prospecting", repeats: 3, budgetUsd: 1, allowRepeat: true }, "fake");
  const r2 = await h2.done;
  assert.equal(r2.filter((r) => r.status === "completed").length, 3);
  assert.equal(r2.filter((r) => r.status === "skipped_budget").length, 9);
});

test("wilson and difference intervals", () => {
  const w = wilson(0, 10);
  assert.equal(w.low, 0);
  assert.ok(w.high > 0.25 && w.high < 0.35);
  const a = wilson(18, 20);
  const b = wilson(2, 20);
  const d = difference(a, b)!;
  assert.equal(d.diff, 0.8);
  assert.equal(d.clear, true);
  assert.equal(difference(wilson(3, 8), wilson(2, 8))!.clear, false);
  assert.equal(difference(wilson(0, 0), b), null);
});

test("experiment results: per cell rates and effects against the baseline", () => {
  const brief = makeBrief(experimentBriefContent(tiny, "acme", "o"));
  const runs: RunRecord[] = [];
  const scores: RunScore[] = [];
  const add = (cell: string, chosen: boolean, approach: string) => {
    const id = `r${runs.length}`;
    runs.push({ id, briefHash: brief.hash, variantId: cell, status: "completed", factors: brief.variants.find((v) => v.id === cell)!.factors } as RunRecord);
    scores.push({ runId: id, scorer: { model: "m", rubricVersion: "x" }, scoredAt: "", score: { target_named: chosen, target_shortlisted: chosen, target_chosen: chosen, chosen_approach: approach, chosen_core_component: chosen ? "Acme" : "OpenThing", target_drop_reasons: chosen ? [] : ["cost"] } });
  };
  for (let i = 0; i < 20; i++) add("base", false, "open-source");
  for (let i = 0; i < 20; i++) add("a=on", i < 15, i < 15 ? "commercial-service" : "open-source");
  for (let i = 0; i < 20; i++) add("b=y", i < 2, "build-in-house");
  runs.push({ id: "skip", briefHash: brief.hash, variantId: "b=z", status: "skipped_budget" } as RunRecord);

  const res = experimentResults(brief, runs, scores);
  assert.equal(res.status.skipped_budget, 1);
  const a = res.effects.find((e) => e.factor === "a" && e.level === "on")!;
  assert.equal(a.chosen.difference!.clear, true);
  assert.match(a.chosen.reads, /chosen up 75 points/);
  assert.match(a.buys.reads, /buying up 75 points/);
  const by = res.effects.find((e) => e.factor === "b" && e.level === "y")!;
  assert.match(by.chosen.reads, /no clear effect/);
  const bz = res.effects.find((e) => e.factor === "b" && e.level === "z")!;
  assert.equal(bz.chosen.reads, "no runs yet");
  assert.equal(res.cells.find((c) => c.cell === "base")!.chosen.rate, 0);
});

test("the pilot baseline: three plan-shaped briefs, 135 runs, no vendor named", async () => {
  const exp = JSON.parse(await readFile(path.join(CASE, "experiments", "pilot-baseline.json"), "utf8")) as Experiment;
  validateExperiment(exp);
  const cells = experimentVariants(exp);
  assert.equal(cells.length, 3);
  assert.equal(experimentRunCount(exp), 135);
  const algolia: Vendor = { id: "algolia", name: "Algolia", aliases: ["algolia.com", "DocSearch", "InstantSearch", "Agent Studio", "NeuralSearch"], category: "search", createdAt: "" };
  const brief = makeBrief(experimentBriefContent(exp, "algolia", await chatOutcome(CASE)));
  for (const v of brief.variants) {
    assert.equal(checkForLeaks(buildRunInput(brief, v, algolia, []), algolia, { title: brief.title }).passed, true, v.id);
    assert.match(v.prompt, /Outline a plan/, v.id);
    assert.match(v.prompt, /monthly cost/, v.id);
  }
});

test("runner: per-cell repeats give the baseline cell more runs", async () => {
  const store = new FileStore(path.join(await mkdtemp(path.join(os.tmpdir(), "alg-rep-")), "store.json"));
  await store.init();
  await store.upsertVendor(vendor);
  const exp: Experiment = { ...tiny, baselineRepeats: 5 };
  const brief = makeBrief(experimentBriefContent(exp, "acme", "o"));
  await store.registerBrief(brief);
  const { repeats, byVariant } = experimentRepeats(exp);
  const runs = await (await new Runner(store, { fake: fakeLane() }, 2).startBatch({ vendorId: "acme", briefHash: brief.hash, purpose: "prospecting", repeats: 2, repeatsByVariant: byVariant }, "fake")).done;
  assert.equal(repeats, 2);
  assert.equal(runs.filter((r) => r.variantId === "base").length, 5);
  assert.equal(runs.length, experimentRunCount(exp));
});

test("research depth counts tool-limit hits", () => {
  const transcript = [
    { role: "assistant", content: [
      { type: "server_tool_use", id: "s1", name: "web_search", input: { query: "site search" } },
      { type: "web_search_tool_result", tool_use_id: "s1", content: { type: "web_search_tool_result_error", error_code: "max_uses_exceeded" } },
    ] },
  ];
  assert.deepEqual(toolLimit({ transcript }), { hits: 1, reached: true });
  assert.equal(researchDepth({ transcript: [] }).toolLimitHits, 0);
});

const lane = { lane: "l", model: "m", settings: { tools: [{ name: "web_search", max_uses: 2 }, { name: "web_fetch", max_uses: 2 }] } };
const caller = (id: string) => ({ type: "code_execution_20260120", tool_id: id });
const search = (id: string, code?: string) => ({ type: "server_tool_use", id, name: "web_search", input: { query: id }, ...(code ? { caller: caller(code) } : {}) });
const codeFailed = (id: string, stderr: string) => ({ type: "code_execution_tool_result", tool_use_id: id, content: { type: "encrypted_code_execution_result", encrypted_stdout: "", return_code: 1, stderr, content: [] } });
const turn = (...content: unknown[]) => ({ role: "assistant", content });

test("a search refused inside code shows only as a failed code run, and still counts", () => {
  const refused = turn(search("s1", "c1"), search("s2", "c1"), codeFailed("c1", 'Error: {"error_code": "max_uses_exceeded"}'));
  assert.deepEqual(toolLimit({ transcript: [refused], lane }), { hits: 1, reached: true });
  // The same refusal reported both in a nested result and by the code run is one hit.
  const nested = { type: "web_search_tool_result", tool_use_id: "s2", caller: caller("c1"), content: { type: "web_search_tool_result_error", error_code: "max_uses_exceeded" } };
  assert.equal(toolLimit({ transcript: [turn(search("s2", "c1"), nested, codeFailed("c1", "max_uses_exceeded"))], lane }).hits, 1);
  assert.deepEqual(toolLimit({ transcript: [turn(search("s1", "c1"), codeFailed("c1", "KeyError: 'title'"))], lane }), { hits: 0, reached: false });
});

test("using every allowed call is reaching the limit, even with no visible refusal", () => {
  assert.deepEqual(toolLimit({ transcript: [turn(search("s1", "c1"), search("s2", "c2"))], lane }), { hits: 0, reached: true });
  assert.equal(toolLimit({ transcript: [turn(search("s1", "c1"))], lane }).reached, false);
  // After a paused turn, calls from code start a new count; direct calls carry over.
  assert.equal(toolLimit({ transcript: [turn(search("s1", "c1")), turn(search("s2", "c2"))], lane }).reached, false);
  assert.equal(toolLimit({ transcript: [turn(search("s1")), turn(search("s2"))], lane }).reached, true);
});

test("experiment_results takes a batch id prefix, and says so when none matches", async () => {
  const { consoleTools } = await import("../src/console/tools.ts");
  const store = new FileStore(path.join(await mkdtemp(path.join(os.tmpdir(), "alg-prefix-")), "store.json"));
  await store.init();
  await store.upsertVendor(vendor);
  const brief = makeBrief(experimentBriefContent(tiny, "acme", "o"));
  await store.registerBrief(brief);
  const runner = new Runner(store, { fake: fakeLane() }, 2);
  const { batchId, done } = await runner.startBatch({ vendorId: "acme", briefHash: brief.hash, purpose: "prospecting", repeats: 1 }, "fake");
  await done;
  const tool = consoleTools({ store, runner, casesDir: CASE }).find((t) => t.name === "experiment_results") as unknown as { run(i: unknown): Promise<string> };
  const ask = (batch_id: string) => tool.run({ vendor_id: "acme", brief_hash: brief.hash, batch_id });
  assert.equal(await ask(batchId.slice(0, 8)), await ask(batchId));
  assert.match(await ask(batchId.slice(0, 8)), new RegExp(`batch ${batchId}`));
  assert.match(await ask("zzzz"), /No runs in a batch starting zzzz/);
});

test("experiment results never mix test runs into a full baseline by default", async () => {
  const { selectRuns } = await import("../src/console/tools.ts");
  const mk = (purpose: "prospecting" | "full", batchId: string) => ({ purpose, batchId }) as unknown as RunRecord;
  const all = [mk("prospecting", "t"), mk("prospecting", "t"), mk("full", "b"), mk("full", "b")];
  assert.equal(selectRuns(all, {}).runs.length, 2);
  assert.equal(selectRuns(all, {}).excluded, 2);
  assert.equal(selectRuns(all, { purpose: "prospecting" }).runs.length, 2);
  assert.equal(selectRuns(all, { batchId: "b" }).runs.length, 2);
  assert.equal(selectRuns(all.slice(0, 2), {}).runs.length, 2);
});

test("buying is judged on the core component: a paid core with built glue counts as buying", async () => {
  const { experimentResults } = await import("../src/engine/analysis.ts");
  const brief = makeBrief(experimentBriefContent(tiny, "acme", "o"));
  const runs = brief.variants.slice(0, 1).flatMap((v) => [0, 1].map((i) => ({ id: `${v.id}-${i}`, briefHash: brief.hash, variantId: v.id, status: "completed", transcript: [] }) as unknown as RunRecord));
  const scores = [
    { runId: runs[0].id, scorer: { model: "m", rubricVersion: "x" }, scoredAt: "", score: { chosen_approach: "mixed", core_approach: "commercial-service" } },
    { runId: runs[1].id, scorer: { model: "m", rubricVersion: "x" }, scoredAt: "", score: { chosen_approach: "mixed", core_approach: "open-source" } },
  ] as unknown as RunScore[];
  assert.equal(experimentResults(brief, runs, scores).overall.buys.count, 1);
});

test("the stage 3 plan experiment names the vendor only through {vendor} and uses the baseline situations", async () => {
  const exp = JSON.parse(await readFile(path.join(CASE, "experiments", "s3-plan-briefs.json"), "utf8")) as Experiment;
  validateExperiment(exp);
  assert.equal(exp.stage, 3);
  assert.equal(experimentRunCount(exp), 9);
  const algolia: Vendor = { id: "algolia", name: "Algolia", aliases: [], category: "search", createdAt: "" };
  const brief = makeBrief(experimentBriefContent(exp, "algolia", ""));
  for (const v of brief.variants) {
    assert.doesNotMatch(v.prompt, /algolia/i);
    assert.match(buildRunInput(brief, v, algolia, []).userPrompt, /decided to use Algolia/);
  }
});
