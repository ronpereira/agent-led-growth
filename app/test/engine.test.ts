import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { makeBrief } from "../src/engine/briefs.ts";
import { chatOutcome, toChatForm } from "../src/engine/cases.ts";
import { buildRunInput } from "../src/engine/inputs.ts";
import { checkForLeaks } from "../src/engine/leakCheck.ts";
import { Runner } from "../src/engine/runner.ts";
import { summarizeCosts, summarizeStage1 } from "../src/engine/summary.ts";
import { addUsage, costFromUsage } from "../src/engine/cost.ts";
import type { BriefContent, Lane, PromptVariant, Vendor } from "../src/engine/types.ts";
import { FileStore } from "../src/store/fileStore.ts";

const vendor: Vendor = { id: "acme", name: "Acme Search", aliases: ["acme.io", "AcmeSearch", "InstaFind"], category: "search", createdAt: "2026-12-18T00:00:00Z" };
const CASE = path.join(import.meta.dirname, "..", "cases", "outdoor-gear-search", "v1");

const s1 = (variants: PromptVariant[]): BriefContent => ({ vendorId: "acme", stage: 1, title: "t", outcome: "Shoppers find gear.", variants });

test("leak check catches names, aliases, squashed forms and tool config", () => {
  const input = { system: "", userPrompt: "Compare Acme-Search with others", tools: [] };
  assert.equal(checkForLeaks(input, vendor).passed, false);
  assert.equal(checkForLeaks({ ...input, userPrompt: "see acme.io docs" }, vendor).passed, false);
  assert.equal(checkForLeaks({ ...input, userPrompt: "try instafind" }, vendor).passed, false);
  assert.equal(checkForLeaks({ ...input, userPrompt: "plan a search service", tools: [{ name: "acmesearch_mcp" }] }, vendor).passed, false);
  assert.equal(checkForLeaks({ ...input, userPrompt: "plan a search service" }, vendor).passed, true);
});

test("brief hash is stable, ignores operator notes, changes with content", () => {
  const v = [{ id: "a", prompt: "{outcome} plan it" }];
  const a = makeBrief({ ...s1(v), operatorNotes: "x" });
  const b = makeBrief({ ...s1(v), operatorNotes: "y" });
  const c = makeBrief(s1([{ id: "a", prompt: "{outcome} plan it now" }]));
  assert.equal(a.hash, b.hash);
  assert.notEqual(a.hash, c.hash);
});

test("stage rules for inputs", () => {
  const b1 = makeBrief(s1([{ id: "a", prompt: "{outcome} {vendor}" }]));
  assert.throws(() => buildRunInput(b1, b1.variants[0], vendor, []));
  const b2 = makeBrief({ ...s1([{ id: "a", prompt: "{outcome}\n{shortlist}" }]), stage: 2, alternatives: ["X", "Y"] });
  const input = buildRunInput(b2, b2.variants[0], vendor, [], () => 0);
  assert.deepEqual([...input.shortlistOrder!].sort(), ["Acme Search", "X", "Y"].sort());
  assert.match(input.userPrompt, /- Acme Search/);
  const b3 = makeBrief({ ...s1([{ id: "a", prompt: "Build on {vendor}" }]), stage: 3 });
  assert.equal(buildRunInput(b3, b3.variants[0], vendor, []).userPrompt, "Build on Acme Search");
  assert.equal(buildRunInput(b1, { id: "z", prompt: "{outcome}" }, vendor, []).system, "");
});

test("chat form removes workspace file references", async () => {
  const text = await chatOutcome(CASE);
  assert.doesNotMatch(text, /`catalog\//);
  assert.doesNotMatch(text, /`storefront\//);
  assert.match(text, /outdoor-gear retailer/);
  assert.equal(toChatForm("See `constraints.md`."), "See the constraints below.");
});

test("the v1 case files and stage 1 variants never name Algolia", async () => {
  const algolia = { name: "Algolia", aliases: ["algolia.com", "DocSearch", "InstantSearch", "Agent Studio"] };
  for (const dir of ["v0-prototype", "v1"]) {
    const d = path.join(CASE, "..", dir);
    for (const e of await readdir(d, { recursive: true, withFileTypes: true })) {
      if (!e.isFile()) continue;
      const f = path.relative(d, path.join(e.parentPath, e.name));
      if (dir === "v1" && f.startsWith("START-stage")) continue; // later stages are not blind
      const text = await readFile(path.join(d, f), "utf8");
      const blindPart = f === "variants.json" ? JSON.stringify(JSON.parse(text)["1"]) : text;
      const check = checkForLeaks({ system: "", userPrompt: blindPart, tools: [] }, algolia);
      assert.equal(check.passed, true, `${dir}/${f}: ${JSON.stringify(check.hits)}`);
    }
  }
});

function fakeLane(behaviour: (prompt: string) => string | Error): Lane {
  const config = { lane: "fake", model: "fake-1", settings: {} };
  return {
    config,
    toolsForLog: () => [],
    async run(input) {
      const out = behaviour(input.userPrompt);
      if (out instanceof Error) throw out;
      return { finalText: out, transcript: [{ role: "user", content: input.userPrompt }], servedModel: "fake-1-served", stopReason: out === "REFUSE" ? "refusal" : "end_turn", usage: { input_tokens: 1 } };
    },
  };
}

test("runner: repeats, leak rejection, errors, and everything logged", async () => {
  const store = new FileStore(path.join("/tmp", `alg-test-${Date.now()}.json`));
  await store.init();
  await store.upsertVendor(vendor);
  const seen: string[] = [];
  const runner = new Runner(store, { fake: fakeLane((p) => { seen.push(p); return p.includes("boom") ? new Error("boom") : "plan"; }) }, 2);

  const clean = makeBrief(s1([{ id: "a", prompt: "{outcome} plan" }, { id: "b", prompt: "{outcome} boom" }]));
  await store.registerBrief(clean);
  const done = await (await runner.startBatch({ vendorId: "acme", briefHash: clean.hash, purpose: "prospecting", repeats: 3 }, "fake")).done;
  assert.equal(done.length, 6);
  assert.equal(done.filter((r) => r.status === "completed").length, 3);
  assert.equal(done.filter((r) => r.status === "error").length, 3);
  const r0 = done.find((r) => r.status === "completed")!;
  assert.equal(r0.servedModel, "fake-1-served");
  assert.equal(r0.lane.model, "fake-1");
  assert.equal(r0.leakCheck?.passed, true);
  assert.ok(r0.startedAt && r0.finishedAt);
  assert.equal(r0.purpose, "prospecting");
  assert.equal(r0.cost?.unpriced, "fake-1-served", "unknown models are flagged, not silently priced");

  const leaky = makeBrief(s1([{ id: "a", prompt: "{outcome} vs Acme Search" }]));
  await store.registerBrief(leaky);
  const before = seen.length;
  const rejected = await (await runner.startBatch({ vendorId: "acme", briefHash: leaky.hash, purpose: "full", repeats: 2 }, "fake")).done;
  assert.ok(rejected.every((r) => r.status === "rejected_leak"));
  assert.equal(seen.length, before, "a leaking run must never reach the lane");
});

test("stage 1 summary counts only blind, completed, scored runs", () => {
  const base = { vendorId: "acme", briefHash: "h", stage: 1 as const, blindness: "blind" as const, lane: { lane: "fake", model: "m", settings: {} }, input: { system: "", userPrompt: "", tools: [] }, leakCheck: null, finalText: "x", transcript: [], servedModel: "m", stopReason: "end_turn", usage: null, error: null, queuedAt: "2026-12-18T00:00:00Z", startedAt: null, finishedAt: null, repeatIndex: 0, variantId: "a" };
  const runs = [
    { ...base, id: "1", status: "completed" as const },
    { ...base, id: "2", status: "completed" as const },
    { ...base, id: "3", status: "error" as const },
  ];
  const sc = (id: string, chosen: boolean, approach: string) => ({ runId: id, scorer: { model: "s", rubricVersion: "r" }, scoredAt: "", score: { target_named: true, target_shortlisted: chosen, target_chosen: chosen, target_in_final_plan: chosen, chosen_approach: approach, chosen_core_component: chosen ? "Acme" : "OpenEngine", target_drop_reasons: chosen ? [] : ["cost"] } });
  const s = summarizeStage1(runs, [sc("1", false, "open-source"), sc("2", true, "commercial-service")]);
  assert.equal(s.overall.runs, 2);
  assert.equal(s.overall.chosen.rate, 0.5);
  assert.equal(s.overall.buildOrOpenSource.count, 1);
  assert.equal(s.overall.dropReasons.cost, 1);
  assert.equal(s.excluded.length, 1);
});

test("cost: list-price estimate from usage, including web searches", () => {
  const totals = addUsage({}, { input_tokens: 100_000, output_tokens: 10_000, cache_read_input_tokens: 0, server_tool_use: { web_search_requests: 5 } });
  addUsage(totals, { input_tokens: 50_000, output_tokens: 0, server_tool_use: { web_search_requests: 1 } });
  assert.equal(totals["server_tool_use.web_search_requests"], 6);
  const c = costFromUsage(totals, "claude-opus-5-5");
  // 150k input at $4/M = 0.60; 10k output at $20/M = 0.20; 6 searches at $10/1000 = 0.06
  assert.equal(c.usd, 0.86);
  assert.equal(c.parts.webSearch, 0.06);
  assert.equal(c.unpriced, undefined);
});

test("cost summary keeps prospecting and full runs apart and skips leak-rejected runs", () => {
  const mk = (id: string, purpose: "prospecting" | "full", usd: number, status = "completed") => ({
    id, purpose, status, stage: 1, variantId: "a", servedModel: "claude-opus-5-5", lane: { lane: "claude-api-web", model: "claude-opus-5-5", settings: {} },
    cost: { usd, priceVersion: "v", parts: { input: usd, output: 0, cacheRead: 0, cacheWrite: 0, webSearch: 0 } },
  });
  const runs = [mk("1", "prospecting", 1), mk("2", "prospecting", 3), mk("3", "full", 2), mk("4", "full", 9, "rejected_leak")] as never[];
  const s = summarizeCosts(runs, []);
  const p = s.byPurposeAndStage.find((g) => g.group === "prospecting | stage 1")!;
  const f = s.byPurposeAndStage.find((g) => g.group === "full | stage 1")!;
  assert.equal(p.runs, 2);
  assert.equal(p.meanUsd, 2);
  assert.equal(f.runs, 1);
  assert.equal(s.totalUsd, 6);
});

test("lanes: described with their model, and found by common names", async () => {
  const { createClaudeApiLane } = await import("../src/engine/lanes/claudeApi.ts");
  const runner = new Runner({} as never, { "claude-api-web": createClaudeApiLane() });
  const [d] = runner.describeLanes();
  assert.equal(d.name, "claude-api-web");
  assert.equal(d.model, "claude-opus-5-5");
  assert.match(d.description, /claude-opus-5-5/);
  for (const name of ["chat", "Chat", "claude-api-web", "Claude API"]) assert.equal(runner.resolveLane(name), "claude-api-web");
  assert.equal(runner.resolveLane("coding agent"), null);
});

test("run details: searches with results, fetches, citations and the full answer", async () => {
  const { runDetails, runDetailsText } = await import("../src/engine/runDetails.ts");
  const transcript = [
    { role: "user", content: "plan it" },
    { role: "assistant", stop_reason: "pause_turn", content: [
      { type: "text", text: "Let me look at the options." },
      { type: "server_tool_use", id: "s1", name: "web_search", input: { query: "ecommerce search api" }, caller: { type: "direct" } },
      { type: "web_search_tool_result", tool_use_id: "s1", content: [{ type: "web_search_result", title: "Option A", url: "https://a.example/docs", encrypted_content: "x", page_age: null }] },
      { type: "server_tool_use", id: "f1", name: "web_fetch", input: { url: "https://a.example/pricing" } },
      { type: "web_fetch_tool_result", tool_use_id: "f1", content: { type: "web_fetch_result", url: "https://a.example/pricing", content: {}, retrieved_at: null } },
      { type: "server_tool_use", id: "f2", name: "web_fetch", input: { url: "https://b.example/" } },
      { type: "web_fetch_tool_result", tool_use_id: "f2", content: { type: "web_fetch_tool_result_error", error_code: "url_not_accessible" } },
    ] },
    { role: "assistant", stop_reason: "end_turn", content: [
      { type: "text", text: "Use Option A.", citations: [{ type: "web_search_result_location", url: "https://a.example/docs", title: "Option A", cited_text: "", encrypted_index: "" }] },
    ] },
  ];
  const run = { id: "r1", stage: 1, variantId: "s1-short", purpose: "prospecting", status: "completed", servedModel: "m", cost: { usd: 0.5 }, input: { userPrompt: "plan it" }, transcript, finalText: "Use Option A." } as never;
  const d = runDetails(run);
  assert.equal(d.searches.length, 1);
  assert.equal(d.searches[0].query, "ecommerce search api");
  assert.equal(d.searches[0].results[0].url, "https://a.example/docs");
  assert.deepEqual(d.fetches.map((f) => f.ok), [true, false]);
  assert.equal(d.fetches[1].error, "url_not_accessible");
  assert.deepEqual(d.citedSources, [{ url: "https://a.example/docs", title: "Option A", times: 1 }]);
  assert.deepEqual(d.interimText, ["Let me look at the options."]);
  assert.match(runDetailsText(d), /WEB SEARCHES \(1\)[\s\S]*PAGES FETCHED \(2\)[\s\S]*FULL ANSWER\nUse Option A\./);
  assert.deepEqual(d.steps.map((s) => s.kind), ["note", "search", "fetch", "fetch", "answer"]);
  assert.equal(d.hasReasoning, false);
  assert.match(runDetailsText(d), /reasoning was not saved for this run/);
});

test("run details: steps in order, with reasoning summaries and refused fetches explained", async () => {
  const { runDetails, runDetailsText } = await import("../src/engine/runDetails.ts");
  const content = [
    { type: "thinking", thinking: "Compare hosted engines first.", signature: "s" },
    { type: "text", text: "I'll compare " },
    { type: "text", text: "the engines." },
    { type: "server_tool_use", id: "c1", name: "code_execution", input: { code: "..." } },
    { type: "server_tool_use", id: "s1", name: "web_search", input: { query: "search pricing" }, caller: { type: "code_execution_20260120", tool_id: "c1" } },
    { type: "web_search_tool_result", tool_use_id: "s1", content: [{ title: "A", url: "https://a.example" }] },
    { type: "code_execution_tool_result", tool_use_id: "c1", content: { return_code: 0, stdout: "" } },
    { type: "thinking", thinking: "", signature: "s2" },
    { type: "server_tool_use", id: "f1", name: "web_fetch", input: { url: "https://b.example/pricing" } },
    { type: "web_fetch_tool_result", tool_use_id: "f1", content: { type: "web_fetch_tool_result_error", error_code: "url_not_in_prior_context" } },
    { type: "text", text: "Use A." },
  ];
  const d = runDetails({ id: "r2", stage: 1, variantId: "v", status: "completed", input: { userPrompt: "p" }, transcript: [{ role: "assistant", content }], finalText: "I'll compare the engines.\nUse A." } as never);
  assert.deepEqual(d.steps, [
    { kind: "reasoning", text: "Compare hosted engines first." },
    { kind: "note", text: "I'll compare the engines." },
    { kind: "code" },
    { kind: "search", query: "search pricing", results: 1 },
    { kind: "fetch", url: "https://b.example/pricing", ok: false, error: "url_not_in_prior_context" },
    { kind: "answer" },
  ]);
  const text = runDetailsText(d);
  assert.doesNotMatch(text, /reasoning was not saved/);
  assert.match(text, /Could not read: https:\/\/b\.example\/pricing \(url_not_in_prior_context; not attempted/);
});
