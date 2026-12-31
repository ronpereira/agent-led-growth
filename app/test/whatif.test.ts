import { test } from "node:test";
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { consoleTools, loadExperiment } from "../src/console/tools.ts";
import { makeBrief } from "../src/engine/briefs.ts";
import { researchDepth, timeline } from "../src/engine/evidence.ts";
import { experimentBriefContent, experimentRunCount } from "../src/engine/experiments.ts";
import { createWhatIfLane } from "../src/engine/lanes/whatIf.ts";
import { runDetails, runDetailsText } from "../src/engine/runDetails.ts";
import { Runner } from "../src/engine/runner.ts";
import { checkTrustItems, draftReads, stratifiedPermutation, TRUST_READ_VERSION, trustTestResults } from "../src/engine/trustRead.ts";
import type { Lane, RunRecord } from "../src/engine/types.ts";
import { loadWhatIf, loadWhatIfs, servesDraft } from "../src/engine/whatif.ts";
import { FileStore } from "../src/store/fileStore.ts";

const whatIfDir = new URL("../whatif", import.meta.url).pathname;
const whatIf = loadWhatIf(whatIfDir, "algolia-trust-page");
const LANE = "claude-whatif-algolia-trust-page";
const casesDir = new URL("../cases", import.meta.url).pathname;
const exp = await loadExperiment(casesDir, "outdoor-gear-search/v1", "s3-trust-page-whatif");
const brief = makeBrief(experimentBriefContent(exp, "algolia", ""));

/** One streamed reply made of whole blocks. */
const reply = (content: any[], stop_reason: string, container?: string) => {
  const ev = (d: any) => `event: ${d.type}\ndata: ${JSON.stringify(d)}\n\n`;
  return new Response([
    ev({ type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, container: null, usage: { input_tokens: 10, output_tokens: 1 } } }),
    ...content.flatMap((b, index) => {
      const start = b.type === "text" ? { ...b, text: "" } : b.type === "tool_use" ? { ...b, input: {} } : b;
      const delta = b.type === "text" ? { type: "text_delta", text: b.text } : b.type === "tool_use" ? { type: "input_json_delta", partial_json: JSON.stringify(b.input) } : null;
      return [ev({ type: "content_block_start", index, content_block: start }), ...(delta ? [ev({ type: "content_block_delta", index, delta })] : []), ev({ type: "content_block_stop", index })];
    }),
    ev({ type: "message_delta", delta: { stop_reason, stop_sequence: null, container: container ? { id: container, expires_at: "2027-01-01T00:00:00Z" } : null }, usage: { output_tokens: 20 } }),
    ev({ type: "message_stop" }),
  ].join(""), { headers: { "content-type": "text/event-stream" } });
};

const open = (id: string, url: string) => ({ type: "tool_use", id, name: "fetch_page", input: { url } });

/** Stands in for the API: `turns` are the agent's replies in order; the page reader returns `live` for any address. */
function fakeApi(turns: Response[], live: (url: string) => any = (url) => ({ type: "web_fetch_result", url, retrieved_at: null, content: { type: "document", title: "Live", citations: null, source: { type: "text", media_type: "text/plain", data: `LIVE ${url}` } } })) {
  const agent: any[] = [];
  const reader: string[] = [];
  const client = new Anthropic({ apiKey: "test", maxRetries: 0, fetch: (async (_u: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (body.model !== "claude-haiku-5-5") { agent.push(body); return turns[agent.length - 1]; }
    const url = String(body.messages[0].content).split("\n").pop()!;
    reader.push(url);
    return Response.json({ id: "r", type: "message", role: "assistant", model: body.model, stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 100, output_tokens: 5 }, content: [{ type: "web_fetch_tool_result", tool_use_id: "s", content: live(url) }] });
  }) as never });
  return { client, agent, reader };
}

const runArm = (arm: "with" | "without", api: ReturnType<typeof fakeApi>, extra = {}) =>
  createWhatIfLane({ whatIf, client: api.client, ...extra }).run({ system: "", userPrompt: "Plan it.", tools: [], simulated: { arm } });

test("the draft stands in only for the Trust Center's own address", () => {
  for (const u of ["https://trust.algolia.com", "http://trust.algolia.com/?tab=1", "https://www.algolia.com/distributed-secure/security-compliance/"]) assert.ok(servesDraft(whatIf, u), u);
  for (const u of ["https://www.algolia.com/pricing", "https://trust.algolia.com/faq", "https://trust.algolia.com.example.com/", "not a url"]) assert.ok(!servesDraft(whatIf, u), u);
});

test("the draft page gives nothing away and names no competitor", () => {
  assert.doesNotMatch(whatIf.page, /draft|simulat|what-if|agent catalyst|typesense|doofinder|constructor|klevu|bloomreach|coveo|elastic|meilisearch|athos/i);
  assert.equal(whatIf.questions.length, 12);
  // About 4 characters a token: the draft must fit the length live pages are cut to.
  assert.ok(whatIf.page.length / 4 < 15000);
});

test("both sides get the same prompt, 4 runs in each of 3 situations", () => {
  assert.equal(experimentRunCount(exp), 24);
  assert.equal(brief.variants.length, 6);
  for (const s of ["a-search-understanding", "b-growth-merchandising", "c-shopping-assistant"]) {
    const pair = brief.variants.filter((v) => v.factors!.brief === s);
    assert.deepEqual(pair.map((v) => v.factors!.whatif).sort(), ["with", "without"]);
    assert.equal(pair[0].prompt, pair[1].prompt);
    assert.doesNotMatch(pair[0].prompt, /\{factor|whatif/);
  }
});

test("the prompts are the ones the December rollout runs used", async () => {
  const old = makeBrief(experimentBriefContent(await loadExperiment(casesDir, "outdoor-gear-search/v1", "s3-plan-briefs"), "algolia", ""));
  for (const v of old.variants) assert.ok(brief.variants.some((x) => x.prompt === v.prompt));
});

test("with: the draft replaces the Trust Center and other pages are read live; without: every page is live", async () => {
  const turns = () => [
    reply([{ type: "text", text: "Looking." }, open("t1", "https://trust.algolia.com/"), open("t2", "https://www.algolia.com/pricing")], "tool_use", "cont_1"),
    reply([{ type: "text", text: "The plan." }], "end_turn"),
  ];
  const a = fakeApi(turns());
  const withPage = await runArm("with", a);
  const b = fakeApi(turns());
  const without = await runArm("without", b);

  assert.equal(withPage.finalText, "The plan.");
  assert.deepEqual(a.reader, ["https://www.algolia.com/pricing"]);
  assert.deepEqual(b.reader, ["https://trust.algolia.com/", "https://www.algolia.com/pricing"]);
  assert.equal(draftReads(withPage), 1);
  assert.equal(draftReads(without), 0);

  // The first request is identical on both sides, and nothing the agent receives says which side it is on.
  assert.deepEqual(a.agent[0], b.agent[0]);
  assert.doesNotMatch(JSON.stringify(a.agent), /draft|simulat|what-?if|"served"/i);

  // The continuation: the agent's turn unchanged, then one message holding only the tool results, in the same container.
  const [, assistant, results] = a.agent[1].messages;
  assert.deepEqual(assistant.content.map((x: any) => x.type), ["text", "tool_use", "tool_use"]);
  assert.deepEqual(results.content.map((x: any) => [x.type, x.tool_use_id]), [["tool_result", "t1"], ["tool_result", "t2"]]);
  assert.equal(results.content[0].content[1].source.data, whatIf.page);
  assert.deepEqual(results.content.map((x: any) => x.content.map((c: any) => c.type)), [["text", "document"], ["text", "document"]]);
  assert.equal(a.agent[1].container, "cont_1");
  assert.deepEqual(a.agent[1].tools, a.agent[0].tools);
});

test("the existing readers see the page reads", async () => {
  const lane = createWhatIfLane({ whatIf });
  const r = await runArm("with", fakeApi([reply([open("t1", "https://trust.algolia.com/")], "tool_use"), reply([{ type: "text", text: "Done." }], "end_turn")]));
  const run = { id: "r1", stage: 3, variantId: "v", status: "completed", lane: lane.config, input: { system: "", userPrompt: "p", tools: [], simulated: { arm: "with" } }, transcript: r.transcript, finalText: r.finalText } as unknown as RunRecord;
  assert.ok(timeline(run).some((s) => s.kind === "fetch" && s.ok && s.text === whatIf.page));
  assert.deepEqual(researchDepth(run), { searches: 0, pagesRead: 1, toolLimitHits: 0, reachedToolLimit: false });
  assert.deepEqual(runDetails(run).fetches.map((f) => [f.url, f.ok]), [["https://trust.algolia.com/", true]]);
  assert.match(runDetailsText(runDetails(run)), /SIMULATED: our draft page/);
});

test("a redirect to the replaced page gets the draft, failed pages are reported, and the page limit holds", async () => {
  const moved = fakeApi([reply([open("t1", "https://www.algolia.com/trust")], "tool_use"), reply([{ type: "text", text: "x" }], "end_turn")],
    () => ({ type: "web_fetch_result", url: "https://trust.algolia.com/", retrieved_at: null, content: { type: "document", title: null, source: { type: "text", media_type: "text/plain", data: "Welcome" } } }));
  assert.equal(draftReads(await runArm("with", moved)), 1);

  const api = fakeApi([reply([open("t1", "https://a.com/1"), open("t2", "ftp://a.com"), open("t3", "https://a.com/3")], "tool_use"), reply([{ type: "text", text: "x" }], "end_turn")],
    () => ({ type: "web_fetch_tool_result_error", error_code: "url_not_accessible" }));
  const r = await runArm("without", api, { maxFetches: 2 });
  assert.deepEqual((r.transcript as any[])[2].content.map((b: any) => b.content.error_code), ["url_not_accessible", "invalid_tool_input", "max_uses_exceeded"]);
  assert.ok(api.agent[1].messages[2].content.every((c: any) => c.is_error === true));
});

test("a paused turn is sent back as it is, and a run that never finishes is an error", async () => {
  const api = fakeApi([reply([{ type: "text", text: "a" }], "pause_turn"), reply([{ type: "text", text: "b" }], "end_turn")]);
  assert.equal((await runArm("with", api)).finalText, "b");
  assert.deepEqual(api.agent[1].messages.map((m: any) => m.role), ["user", "assistant"]);
  await assert.rejects(runArm("with", fakeApi([reply([{ type: "text", text: "a" }], "pause_turn")]), { maxRequests: 1 }), /did not finish/);
});

async function setup(run: Lane["run"]) {
  const store = new FileStore(path.join(await mkdtemp(path.join(os.tmpdir(), "alg-whatif-")), "store.json"));
  await store.init();
  await store.upsertVendor({ id: "algolia", name: "Algolia", aliases: [], category: "search", createdAt: "" });
  await store.registerBrief(brief);
  const whatif: Lane = { ...createWhatIfLane({ whatIf }), run };
  const plain: Lane = { config: { lane: "plain", model: "m", settings: {} }, toolsForLog: () => [], run };
  return { store, runner: new Runner(store, { [LANE]: whatif, plain }, 3) };
}

test("the test runs only on its own lane, and each run is logged with its side", async () => {
  const { store, runner } = await setup(async (input) => ({ finalText: "ok", transcript: [], servedModel: "claude-opus-5-5", stopReason: "end_turn", usage: { side: input.simulated!.arm } }));
  const req = { vendorId: "algolia", briefHash: brief.hash, purpose: "full" as const, repeats: 1 };
  await assert.rejects(runner.startBatch(req, "plain"), /needs the what-if lane/);
  const other = makeBrief({ vendorId: "algolia", stage: 3, title: "t", outcome: "o", variants: [{ id: "a", prompt: "{vendor}" }] });
  await store.registerBrief(other);
  await assert.rejects(runner.startBatch({ ...req, briefHash: other.hash }, LANE), /only runs with-and-without/);

  const runs = await (await runner.startBatch(req, LANE)).done;
  assert.equal(runs.length, 6);
  for (const r of runs) {
    assert.equal(r.input.simulated!.arm, r.factors!.whatif);
    assert.equal(r.usage!.side, r.factors!.whatif);
  }
});

const item = (question: string, over = {}) => ({ question, status: "answered" as const, quote: "Data is encrypted at rest", link: "https://trust.algolia.com/", check: "agrees" as const, why: "", ...over });

test("a question counts only with a real quote, a link to Algolia's own site and no contradiction", () => {
  const answer = "Data is encrypted at rest ([source](https://trust.algolia.com/)). See https://algolia.com.evil.io/x and https://example.com/a.";
  const count = (over: object) => checkTrustItems([item("encryption", over)], { questions: [whatIf.questions[0]], vendorSite: "algolia.com" }, answer)[0].counts;
  assert.equal(count({}), true);
  assert.equal(count({ quote: "Data is never stored" }), false);
  assert.equal(count({ link: "" }), false);
  assert.equal(count({ link: "https://example.com/a" }), false);
  assert.equal(count({ link: "https://algolia.com.evil.io/x" }), false);
  assert.equal(count({ link: "https://www.algolia.com/not-in-the-answer" }), false);
  assert.equal(count({ check: "contradicts" }), false);
  assert.equal(count({ status: "left-open" }), false);
  assert.throws(() => checkTrustItems([], whatIf, answer), /0 entries/);
});

test("the exact permutation p-value matches cases worked out by hand", () => {
  // One group, 2 against 2, fully separated: 2 of the 6 splits are as extreme.
  assert.ok(Math.abs(stratifiedPermutation([{ with: [1, 1], without: [0, 0] }]) - 2 / 6) < 1e-12);
  assert.equal(stratifiedPermutation([{ with: [3, 3], without: [3, 3] }]), 1);
  // Two such groups: only the 2 of 36 combinations where both separate the same way.
  assert.ok(Math.abs(stratifiedPermutation([{ with: [1, 1], without: [0, 0] }, { with: [1, 1], without: [0, 0] }]) - 2 / 36) < 1e-12);
});

/** Finished runs with a saved score: `counted` questions answered, optionally with a wrong claim. */
function scored(arm: "with" | "without", situation: string, n: number, counted: number, opts: { wrong?: boolean; draft?: boolean } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const id = `${arm}-${situation}-${i}`;
    const items = whatIf.questions.map((q, k) => ({ ...item(q.id, opts.wrong && k === 11 ? { check: "contradicts", why: "x" } : {}), quoteFound: true, ownLink: true, counts: k < counted }));
    return {
      run: { id, status: "completed", factors: { brief: situation, whatif: arm }, input: { simulated: { arm } }, cost: { usd: 2 }, transcript: opts.draft ? [{ role: "assistant", content: [{ type: "web_fetch_tool_result", served: "draft" }] }] : [] } as unknown as RunRecord,
      score: { runId: id, scorer: { model: "m", rubricVersion: "r" }, scoredAt: "", score: { trustRead: { version: TRUST_READ_VERSION, whatIf: whatIf.id, items } } } as any,
    };
  });
}
const verdict = (rows: ReturnType<typeof scored>) => trustTestResults(rows.map((r) => r.run), rows.map((r) => r.score), whatIf);
const sides = (n: number, w: number, wo: number, o: { wrong?: boolean } = {}) => ["a", "b", "c"].flatMap((s) => [...scored("with", s, n, w, { ...o, draft: true }), ...scored("without", s, n, wo)]);

test("the verdict follows the rule fixed in advance", () => {
  const won = verdict(sides(4, 8, 3));
  assert.equal(won.verdict, "the page changed the answers");
  assert.deepEqual([won.bySide.with.meanQuestionsAnswered, won.bySide.without.meanQuestionsAnswered, won.bySide.with.plansThatReceivedTheDraft], [8, 3, 12]);
  assert.equal(verdict(sides(4, 3, 3)).verdict, "no clear change");
  assert.equal(verdict(sides(4, 2, 8)).verdict, "no clear change");
  assert.match(verdict(sides(4, 8, 3, { wrong: true })).verdict, /not proven/);
  assert.match(verdict(sides(1, 8, 3)).verdict, /not finished/);
  assert.match(verdict([...sides(4, 8, 3), ...scored("without", "d", 1, 3, { draft: true })]).verdict, /invalid/);
});

test("console: score_trust reads finished plans once, trust_test_results reports them, and other batches are refused", async () => {
  const { store, runner } = await setup(async () => ({ finalText: "Data is encrypted at rest (https://trust.algolia.com/).", transcript: [], servedModel: "claude-opus-5-5", stopReason: "end_turn", usage: {} }));
  const { batchId, done } = await runner.startBatch({ vendorId: "algolia", briefHash: brief.hash, purpose: "full", repeats: 1 }, LANE);
  await done;
  let calls = 0;
  const scorerClient = new Anthropic({ apiKey: "test", fetch: (async (_u: unknown, init: RequestInit) => {
    calls++;
    // The scorer must not learn which side the plan is on.
    assert.doesNotMatch(String(init.body), /simulat|what-?if|draft/i);
    const items = whatIf.questions.map((q) => (q.id === "encryption" ? item(q.id) : item(q.id, { status: "not-mentioned", quote: "", link: "" })));
    return Response.json({ id: "s", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 100 }, content: [{ type: "text", text: JSON.stringify({ items }) }] });
  }) as never });
  const tools = consoleTools({ store, runner, casesDir, whatIfs: [whatIf], scorerClient });
  const call = async (name: string, input: object) => (tools.find((t) => t.name === name) as any).run(input) as Promise<string>;

  const first = JSON.parse(await call("score_trust", { batch_ids: [batchId.slice(0, 8)], budget_usd: 5 }));
  assert.deepEqual([first.read, first.remaining, first.errors], [6, 0, []]);
  assert.equal(JSON.parse(await call("score_trust", { batch_ids: [batchId], budget_usd: 5 })).alreadyRead, 6);
  assert.equal(calls, 6);
  const results = JSON.parse(await call("trust_test_results", { batch_ids: [batchId] }));
  assert.equal(results.simulated, true);
  assert.equal(results.bySide.with.meanQuestionsAnswered, 1);
  assert.match(results.verdict, /not finished/);
  assert.match(await call("trust_test_results", { batch_ids: ["nope"] }), /No runs in a batch/);
});

test("console: ordinary rollout plans are read with the same questions, all of them, and never mixed with simulated runs", async () => {
  const { store, runner } = await setup(async () => { throw new Error("must not run"); });
  const base = { vendorId: "algolia", stage: 3, purpose: "full", briefHash: "c4449a92ff", status: "completed", input: {}, transcript: [], servedModel: "claude-opus-5-5", lane: { lane: "claude-api-web", model: "claude-opus-5-5", settings: {} }, batchId: "old", queuedAt: "2026-12-21T00:00:00.000Z", finalText: "Data is encrypted at rest (https://trust.algolia.com/). Audits: SOC 2." };
  const add = (id: string, o: object = {}) => store.saveRun({ ...base, id, factors: { brief: id[0] }, ...o } as any);
  await add("a1"); await add("b1"); await add("b2", { batchId: "new" });
  await add("x1", { status: "failed", finalText: null });
  await add("x2", { purpose: "prospecting" });
  await add("x3", { input: { simulated: { arm: "without" } } });
  await add("x4", { queuedAt: "2027-01-15T00:00:00.000Z" });
  await add("x5", { briefHash: "d000000000" });
  let calls = 0;
  const scorerClient = new Anthropic({ apiKey: "test", fetch: (async () => {
    calls++;
    const items = whatIf.questions.map((q) => (q.id === "encryption" ? item(q.id) : q.id === "audit-reports" ? item(q.id, { quote: "SOC 2", link: "" }) : item(q.id, { status: "not-mentioned", quote: "", link: "" })));
    return Response.json({ id: "s", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 100 }, content: [{ type: "text", text: JSON.stringify({ items }) }] });
  }) as never });
  const tools = consoleTools({ store, runner, casesDir, whatIfs: [whatIf], scorerClient });
  const call = async (name: string, input: object) => (tools.find((t) => t.name === name) as any).run(input) as Promise<string>;
  const which = { test_page: "algolia-trust-page", brief_hash: "c4449a92", queued_before: "2026-12-31" };

  const before = JSON.parse(await call("rollout_trust_results", which));
  assert.deepEqual([before.byStatus, before.completedByBatch, before.runs.scored, before.complete, before.warning], [{ completed: 3, failed: 1 }, { old: 2, new: 1 }, 0, false, undefined]);
  assert.equal(calls, 0);
  const scoredNow = JSON.parse(await call("score_rollout_trust", { ...which, budget_usd: 5 }));
  assert.deepEqual([scoredNow.read, scoredNow.remaining, scoredNow.errors, calls], [3, 0, [], 3]);
  assert.equal(JSON.parse(await call("score_rollout_trust", { ...which, budget_usd: 5 })).alreadyRead, 3);
  const r = JSON.parse(await call("rollout_trust_results", which));
  assert.deepEqual([r.simulated, r.complete, r.plans, r.meanAnsweredWithLink, r.meanAnsweredWithOrWithoutLink], [false, true, 3, 1, 2]);
  assert.deepEqual(r.bySituation.map((s: any) => [s.situation, s.plans]), [["a", 1], ["b", 2]]);
  assert.match(await call("rollout_trust_results", { ...which, test_page: "nope" }), /no test page nope/);
  assert.match(await call("rollout_trust_results", { ...which, queued_before: "soon" }), /not a date/);
  assert.match(await call("rollout_trust_results", { ...which, brief_hash: "ffffff" }), /No full rollout runs/);
  await add("c1", { lane: { ...base.lane, settings: { effort: "low" } } });
  assert.match(JSON.parse(await call("rollout_trust_results", which)).warning, /2 different lane setups/);
});

/** A copy of the test pages with a second vendor's added, from files alone. */
async function withSecondVendor(change: (meta: any) => void = () => {}) {
  const dir = path.join(await mkdtemp(path.join(os.tmpdir(), "alg-whatif-dir-")), "whatif");
  await cp(whatIfDir, dir, { recursive: true });
  const meta = JSON.parse(await readFile(path.join(dir, "algolia-trust-page", "whatif.json"), "utf8"));
  Object.assign(meta, { id: "acme-trust-page", vendorId: "acme", vendorSite: "acme.com", title: "Acme Trust", serveAt: ["https://acme.com/trust"] });
  delete meta.extraQuestions;
  change(meta);
  await mkdir(path.join(dir, "acme-trust-page"));
  await writeFile(path.join(dir, "acme-trust-page", "whatif.json"), JSON.stringify(meta));
  await writeFile(path.join(dir, "acme-trust-page", "page.md"), "# Acme Trust");
  return dir;
}

test("a second vendor needs only files: it gets its own lane and the shared questions", async () => {
  const all = loadWhatIfs(await withSecondVendor());
  assert.deepEqual(all.map((w) => [w.id, w.vendorId, w.questions.length]), [["acme-trust-page", "acme", 11], ["algolia-trust-page", "algolia", 12]]);
  assert.deepEqual(all.map((w) => createWhatIfLane({ whatIf: w }).config.lane), ["claude-whatif-acme-trust-page", LANE]);
  assert.ok(servesDraft(all[0], "https://www.acme.com/trust/") && !servesDraft(all[0], "https://trust.algolia.com"));
  // The shared list is used for every vendor, so it can't name one.
  assert.doesNotMatch(await readFile(path.join(whatIfDir, "trust-questions.json"), "utf8"), /algolia|snaplogic/i);
});

test("a test page with missing or stray facts, or the wrong id, is refused", async () => {
  const load = async (change: (m: any) => void) => loadWhatIfs(await withSecondVendor(change));
  await assert.rejects(load((m) => { delete m.facts.dpa; }), /no facts for: dpa/);
  await assert.rejects(load((m) => { m.facts.dpaa = "x"; }), /don't exist: dpaa/);
  await assert.rejects(load((m) => { m.id = "other"; }), /must match the folder name/);
  await assert.rejects(load((m) => { m.extraQuestions = [{ id: "dpa", ask: "", answered: "", facts: "" }]; }), /same question id twice/);
});

test("a test page can't be used for another vendor's questions", async () => {
  const { store, runner } = await setup(async () => { throw new Error("must not run"); });
  await store.upsertVendor({ id: "acme", name: "Acme", aliases: [], category: "search", createdAt: "" });
  const acme = makeBrief(experimentBriefContent(exp, "acme", ""));
  await store.registerBrief(acme);
  await assert.rejects(runner.startBatch({ vendorId: "acme", briefHash: acme.hash, purpose: "full", repeats: 1 }, LANE), /draft page for algolia, so it can't run questions about acme/);
  assert.equal((await store.listRuns({ vendorId: "acme" })).length, 0);
});

test("scores read with older facts are read again, and correcting a fact doesn't separate the runs", () => {
  const [row] = scored("without", "a", 1, 3);
  row.score.score.trustRead.version = "2026-12-28.1";
  assert.equal(trustTestResults([row.run], [row.score], whatIf).runs.scored, 0);
  const corrected = { ...whatIf, questions: whatIf.questions.map((q) => ({ ...q, facts: "changed" })) };
  assert.deepEqual(createWhatIfLane({ whatIf: corrected }).config, createWhatIfLane({ whatIf }).config);
});
