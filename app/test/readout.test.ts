import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { baselineSteps, buildReadout, checkReadout, listReadoutPages, listReadouts, loadReadoutFile, loadReadoutPage, type ReadoutFile } from "../src/readout/model.ts";
import { renderIndex, renderPage, renderPilot, renderReadout } from "../src/readout/render.ts";
import type { RunRecord } from "../src/engine/types.ts";
import type { RunScore, Store } from "../src/store/store.ts";

const DIR = path.join(import.meta.dirname, "..", "readouts");
/** The December Algolia readout, replaced in the app on 2 January 2027. Kept only to test the data-file layout. */
const OLD = path.join(import.meta.dirname, "fixtures", "readouts");

const dataFiles = async () =>
  (await Promise.all([DIR, OLD].map(async (dir) => (await listReadouts(dir)).map((s) => [dir, s] as const)))).flat();

test("every readout file parses and passes the demo checks", async () => {
  for (const [dir, s] of await dataFiles()) {
    const f = await loadReadoutFile(dir, s);
    assert.ok(f, s);
    assert.deepEqual(checkReadout(f!), [], s);
  }
});

test("slugs can't reach outside the readouts folder", async () => {
  assert.equal(await loadReadoutFile(DIR, "../package"), null);
});

test("the readout follows the approved demo order, and the pilot is last", async () => {
  const r = await buildReadout((await loadReadoutFile(OLD, "algolia-december"))!);
  const html = renderReadout(r);
  const order = ["id=\"frame\"", "id=\"decision\"", "id=\"evidence\"", "id=\"fixes\"", "id=\"proof\"", "id=\"advice\"", "id=\"pilot\"", "id=\"appendix\""].map((x) => html.indexOf(x));
  assert.ok(order.every((x) => x > 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  // The proof is filled in, labelled simulated, and names the unpublished page.
  assert.doesNotMatch(html, /Not run yet/);
  assert.match(html, /A simulated test of one fix/);
  // The fixes section is a three-row summary; the cards are in an appendix.
  assert.match(html, /Three fixes Algolia can implement in days/);
  assert.match(html, /How we'll know it worked/);
  assert.ok(html.indexOf('id="fix-details"') > html.indexOf('id="pilot"'));
  assert.match(html, /An early sign, not proof/);
  assert.match(html, /Proposed trust page for Algolia/);
  assert.ok(html.indexOf('id="test-details"') > html.indexOf('id="appendix"'));
  assert.doesNotMatch(html, /The proof</);
  // Operate and Renew are named as not tested yet; no run codes, file paths or "on the cycle" shorthand.
  assert.match(html, /Operate and Renew: not tested yet\./);
  assert.doesNotMatch(html, /stated plan|on the cycle|Runs shown/);
});

test("how an agent decides: both runs side by side, fixes point to the path, and it is optional", async () => {
  const f = (await loadReadoutFile(OLD, "algolia-december"))!;
  const html = renderReadout(await buildReadout(f));
  for (const x of f.decision!.comparison.runs) assert.ok(html.includes(x.chose) && !html.includes(x.runId.slice(0, 8)));
  assert.ok(!html.includes("Where it acts on the agent's path"));

  assert.match(html, /Why agents say they choose Algolia/);
  assert.match(html, /not proven causes/);

  const bad = structuredClone(f);
  bad.decision!.strengths!.items[0].runs = 79;
  bad.decision!.comparison.rows[0].cells.pop();
  bad.fixes.items[0].pathStep = 9;
  const problems = checkReadout(bad).join("\n");
  assert.match(problems, /one entry per run/);
  assert.match(problems, /isn't on the agent's path/);
  assert.match(problems, /more runs than chose the vendor/);
  const noStrengths = renderReadout(await buildReadout({ ...f, decision: { ...f.decision!, strengths: undefined } }));
  assert.ok(!noStrengths.includes("Why agents say they choose Algolia"));

  const without = renderReadout(await buildReadout({ ...f, decision: undefined }));
  assert.ok(!without.includes("id=\"decision\""));
  assert.match(without, /id="evidence" class="page">\s*<header class="sec"><span class="num">2</);
});

test("checks catch a readout that breaks the demo rules", async () => {
  const f = (await loadReadoutFile(DIR, "layout-sample"))!;
  const bad: ReadoutFile = structuredClone(f);
  bad.fixes.items = bad.fixes.items.slice(0, 2).map((x) => ({ ...x, step: "evaluate", sources: [], target: undefined }));
  bad.cycle = bad.cycle.map((c) => (c.step === "renew" ? { ...c, status: "measured" } : c));
  const problems = checkReadout(bad).join("\n");
  assert.match(problems, /3 to 5 fixes/);
  assert.match(problems, /more than one step/);
  assert.match(problems, /no sources/);
  assert.match(problems, /written target/);
  assert.match(problems, /Step 8 is a stated plan/);
});

test("pilot screen states option C: one proven fix is a pass, fee, standing ledger", async () => {
  const r = await buildReadout((await loadReadoutFile(DIR, "layout-sample"))!);
  const html = renderPilot(r);
  assert.match(html, /At least <strong>one fix<\/strong> changes what agents answer, by its written target/);
  assert.match(html, /falls by more than 12 points, both sides review why before the pass counts/);
  assert.match(html, /can cancel with 30 days' notice/);
  assert.match(html, /approves and publishes, within 2 weeks/);
  assert.match(html, /approves every pricing and security statement/);
  assert.match(html, /Nothing published within 2 weeks/);
  assert.match(html, /One free second round/);
  assert.match(html, /The pilot costs Example Vendor nothing/);
  assert.match(html, /How the pilot works/);
  assert.match(html, /\$6,000 a month/);
  assert.match(html, /standing ledger/);
  assert.match(html, /Terms and measures/);
  for (const f of r.fixes.items) assert.ok(html.includes(f.title));
});

test("text from a readout file is escaped", async () => {
  const f = (await loadReadoutFile(OLD, "algolia-december"))!;
  const r = await buildReadout({ ...f, title: "<script>x</script>" });
  assert.ok(!renderReadout(r).includes("<script>x</script>"));
});

const run = (id: string, batchId: string, status: RunRecord["status"] = "completed") =>
  ({ id, batchId, stage: 1, blindness: "blind", status, vendorId: "v1" }) as unknown as RunRecord;
const score = (runId: string, s: Record<string, unknown>): RunScore => ({ runId, scorer: { model: "m", rubricVersion: "r" }, score: s, scoredAt: "" });

test("steps 1 to 3 come from the baseline batch only", () => {
  const runs = [run("a", "B"), run("b", "B"), run("c", "B"), run("d", "other"), run("e", "B", "error")];
  const scores = [
    score("a", { core_approach: "commercial-service", target_named: true, target_shortlisted: true, target_chosen: true, target_drop_reasons: [] }),
    score("b", { core_approach: "commercial-service", target_named: true, target_shortlisted: true, target_chosen: false, target_drop_reasons: ["cost"] }),
    score("c", { core_approach: "open-source", target_named: false, target_shortlisted: false, target_chosen: false, target_drop_reasons: ["not-considered"] }),
    score("d", { core_approach: "commercial-service", target_named: true, target_chosen: true }),
  ];
  const { runs: n, steps } = baselineSteps(runs, scores, "B");
  assert.equal(n, 3);
  assert.deepEqual(steps.map((s) => s.reached), [{ count: 2, of: 3 }, { count: 2, of: 3 }, { count: 1, of: 3 }]);
  assert.deepEqual(steps[2].drops, { count: 1, of: 2 });
  assert.deepEqual(steps[2].topReasons, [{ reason: "cost", count: 1 }]);
});

test("live numbers replace the snapshot when the store has the batch, and the snapshot stays if it fails", async () => {
  const f = (await loadReadoutFile(OLD, "algolia-december"))!;
  const batch = f.baseline!.batchId;
  const store = {
    listVendors: async () => [{ id: "v1", name: "Algolia", aliases: [] }],
    listRuns: async () => [run("a", batch)],
    listScores: async () => [score("a", { core_approach: "commercial-service", target_named: true, target_chosen: true })],
  } as unknown as Store;
  const live = await buildReadout(f, store);
  assert.equal(live.cycleSource.kind, "live");
  assert.deepEqual(live.cycle.find((c) => c.step === "evaluate")!.reached, { count: 1, of: 1 });

  const broken = { listVendors: async () => { throw new Error("down"); } } as unknown as Store;
  const snap = await buildReadout(f, broken);
  assert.equal(snap.cycleSource.kind, "snapshot");
  assert.deepEqual(snap.cycle.find((c) => c.step === "evaluate")!.reached, { count: 78, of: 135 });
});

test("proposed fixes are labelled on the readout and the pilot screen, with the caveats", async () => {
  const r = await buildReadout((await loadReadoutFile(OLD, "algolia-december"))!);
  assert.equal(r.fixes.status, "proposed");
  for (const html of [renderReadout(r), renderPilot(r)]) {
    assert.match(html, /Proposed:/);
    assert.match(html, /research limit|Read with care/);
    for (const f of r.fixes.items) assert.ok(html.includes(esc(f.title)), f.title);
  }
  // A proposed fix needs no target yet, but the checks still apply to count, steps and sources.
  assert.deepEqual(checkReadout(r), []);
  const bad = structuredClone(r);
  bad.fixes.items = bad.fixes.items.slice(0, 1);
  assert.match(checkReadout(bad).join("\n"), /3 to 5 fixes/);
});

const esc = (x: string) => x.replace(/'/g, "&#39;").replace(/"/g, "&quot;");

test("the readout and pilot screen name the vendor instead of saying you (Ron, 28 December)", async () => {
  for (const [dir, slug] of await dataFiles()) {
    const r = await buildReadout((await loadReadoutFile(dir, slug))!);
    for (const html of [renderReadout(r), renderPilot(r)]) {
      const text = html
        .replace(/<style>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>/g, "")
        .replace(/<[^>]+>/g, " ")
        // Quoted words of agents or of the vendor's own pages may say "you".
        .replace(/(&quot;|")[^"&]*?(&quot;|")/g, "");
      assert.doesNotMatch(text, /\byou(r|rs|'ve|'re|&#39;ve|&#39;re)?\b/i, slug);
    }
  }
});

test("Algolia pilot says what the monthly fee buys and the first 12 months, both pages", async () => {
  const r = await buildReadout((await loadReadoutFile(OLD, "algolia-december"))!);
  for (const html of [renderPilot(r), renderReadout(r)]) {
    assert.match(html, /What \$6,000 a month buys/);
    assert.match(html, /The first 12 months/);
    assert.match(html, /Months 10 to 12:/);
    assert.doesNotMatch(html, /After a pass:/);
    assert.doesNotMatch(html, /Program Plus/);
  }
});

test("Algolia readout explains real agent traffic to the pricing page in the appendix", async () => {
  const r = await buildReadout((await loadReadoutFile(OLD, "algolia-december"))!);
  const html = renderReadout(r);
  assert.match(html, /id="agent-traffic"/);
  assert.match(html, /How much agent traffic reaches Algolia(&#39;|'|&#x27;)s pricing page/);
  assert.match(html, /34 of 135 buying runs/);
  assert.match(html, /about 3\.5% of AI crawler requests in November 2026/);
  assert.match(html, /Claude-User, ChatGPT-User/);
  assert.match(html, /href="#agent-traffic"/);
  assert.doesNotMatch(html.slice(html.indexOf('id="agent-traffic"')).split("</div>")[0], /\byou\b/i);
});

test("the Algolia readout in the app is the new one, with nothing that was set aside", async () => {
  assert.ok((await listReadoutPages(DIR)).includes("algolia-2027-01-08"));
  assert.equal(await loadReadoutFile(DIR, "algolia-2027-01-08"), null);
  const html = renderPage((await loadReadoutPage(DIR, "algolia-2027-01-08"))!);
  assert.match(html, /<title>Can an AI agent do its job with Algolia\?<\/title>/);
  assert.match(html, /No fix has been shown to work yet\./);
  assert.doesNotMatch(html, /6,000|50,000|pilot|a month buys/i);
});

test("readouts written as a document are safe to share", async () => {
  const pages = await listReadoutPages(DIR);
  const data = await listReadouts(DIR);
  for (const slug of pages) {
    assert.ok(!data.includes(slug), `${slug} has both a document and a data file`);
    const html = (await loadReadoutPage(DIR, slug))!;
    assert.match(html, /^<h1>/, slug);
    assert.doesNotMatch(html, /<(script|iframe|img|link)|claude\.ai|railway|github\.com|peartree/i, slug);
    for (const [, url] of html.matchAll(/href="([^"]*)"/g)) assert.match(url, /^https:\/\//, slug);
    const text = html.replace(/<[^>]+>/g, " ").replace(/“[^”]*”/g, "");
    assert.doesNotMatch(text, /\byou(r|rs|’ve|’re)?\b/i, slug);
  }
  assert.equal(await loadReadoutPage(DIR, "../package"), null);
});

test("the list links a pilot page only for readouts that have one", () => {
  const html = renderIndex(["a-page"], ["b-data"]);
  assert.match(html, /\/readout\/a-page\/"/);
  assert.doesNotMatch(html, /a-page\/pilot/);
  assert.match(html, /b-data\/pilot/);
});
