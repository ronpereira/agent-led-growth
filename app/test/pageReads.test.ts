import { test } from "node:test";
import assert from "node:assert/strict";
import { pageReadsByDomain, pageTextExport, siteOf } from "../src/engine/pageReads.ts";
import { runsInBatch, consoleTools } from "../src/console/tools.ts";

const fetchBlocks = (id: string, url: string, ok: boolean) => [
  { type: "server_tool_use", id, name: "web_fetch", input: { url } },
  ok
    ? { type: "web_fetch_tool_result", tool_use_id: id, content: { type: "web_fetch_result", url, content: {} } }
    : { type: "web_fetch_tool_result", tool_use_id: id, content: { type: "web_fetch_tool_result_error", error_code: "url_not_accessible" } },
];
const mkRun = (id: string, batchId: string, fetches: [string, boolean][], queuedAt = "2026-12-20T00:00:00Z") => ({
  id, batchId, vendorId: "algolia", stage: 1, variantId: "s1-short", status: "completed", queuedAt, lane: { model: "m" }, servedModel: "m", finalText: "",
  input: { userPrompt: "q" },
  transcript: [{ role: "user", content: "q" }, { role: "assistant", content: fetches.flatMap(([u, ok], i) => fetchBlocks(`${id}-${i}`, u, ok)) }],
}) as any;

const BATCH = "ffe31663-1111-4222-8333-444455556666";
const runs = [
  mkRun("r1", BATCH, [["https://www.algolia.com/pricing", true], ["https://docs.algolia.com/x", true], ["https://typesense.org/", true]]),
  mkRun("r2", BATCH, [["https://www.algolia.com/pricing", true], ["https://www.algolia.com/blocked", false]]),
  mkRun("r3", BATCH, [["https://www.algolia.com/blocked", false]]),
  mkRun("r4", BATCH, []),
  mkRun("o1", "aaaa0000-other", [["https://www.algolia.com/pricing", true]]),
];

test("siteOf groups subdomains and keeps country second levels", () => {
  assert.equal(siteOf("docs.algolia.com"), "algolia.com");
  assert.equal(siteOf("shop.example.co.uk"), "example.co.uk");
  assert.equal(siteOf("algolia.com"), "algolia.com");
});

test("runsInBatch matches a unique prefix and refuses ambiguous ones", () => {
  const b = runsInBatch(runs, "ffe31663");
  assert.ok(!("error" in b));
  assert.equal(b.runs.length, 4);
  assert.equal(b.batchId, BATCH);
  assert.ok("error" in runsInBatch([...runs, mkRun("x", "ffe31663-other", [])], "ffe31663"));
  assert.ok("error" in runsInBatch(runs, "nope"));
});

test("pageReadsByDomain tallies one domain with subdomains and lists runs", () => {
  const batch = runs.filter((r) => r.batchId === BATCH);
  const out = pageReadsByDomain(batch, { domain: "https://www.algolia.com/" });
  assert.equal(out.domain, "algolia.com");
  assert.equal(out.runs, 4);
  assert.equal(out.runsThatReadDomain, 2);
  assert.equal(out.runsThatTriedDomain, 3);
  const d = out.domains[0];
  assert.equal(d.reads, 3);
  assert.equal(d.failed, 2);
  assert.deepEqual(d.urls[0], { url: "https://www.algolia.com/pricing", reads: 2, failed: 0, runs: 2 });
  assert.equal(d.runList?.length, 3);
  assert.deepEqual(d.urls.find((u) => u.url.endsWith("/blocked"))?.failedBy, { url_not_accessible: 2 });
});

test("pageReadsByDomain without a domain groups by site", () => {
  const out = pageReadsByDomain(runs.filter((r) => r.batchId === BATCH), { topUrls: 1 });
  assert.equal(out.runsWithAnyPageRead, 2);
  assert.deepEqual(out.domains.map((d) => [d.domain, d.runsRead]), [["algolia.com", 2], ["typesense.org", 1]]);
  assert.equal(out.domains[0].urls.length, 1);
});

test("console tools: list_runs filters by batch, batch_page_reads reads every vendor", async () => {
  const store = {
    listVendors: async () => [{ id: "algolia" }],
    listRuns: async ({ vendorId }: { vendorId: string }) => runs.filter((r) => r.vendorId === vendorId),
  };
  const tools = consoleTools({ store: store as never, runner: {} as never, casesDir: "/tmp" });
  const call = (name: string, input: Record<string, unknown>) => (tools.find((t) => t.name === name) as any).run(input) as Promise<string>;
  const listed = JSON.parse(await call("list_runs", { vendor_id: "algolia", batch_id: "ffe31663", limit: 200 }));
  assert.equal(listed.runsInBatch, 4);
  assert.ok(listed.runs.every((r: any) => r.batchId === BATCH));
  const reads = JSON.parse(await call("batch_page_reads", { batch_id: "ffe31663", domain: "algolia.com" }));
  assert.equal(reads.runsThatReadDomain, 2);
  assert.deepEqual(reads.runStatus, { completed: 4 });
});

test("pageTextExport gives the text each run received, and tells an empty page from a failed one", () => {
  const page = (id: string, url: string, content: unknown) => [
    { type: "server_tool_use", id, name: "web_fetch", input: { url } },
    { type: "web_fetch_tool_result", tool_use_id: id, content },
  ];
  const doc = (url: string, data: string) => ({ type: "web_fetch_result", url, content: { type: "document", source: { type: "text", media_type: "text/plain", data } } });
  const r = mkRun("p1", BATCH, []);
  r.transcript = [{ role: "user", content: "q" }, { role: "assistant", content: [
    ...page("a", "https://www.algolia.com/pricing", doc("https://www.algolia.com/pricing", "Grow Plus")),
    ...page("b", "https://trust.algolia.com/", doc("https://trust.algolia.com/", "")),
    ...page("c", "https://www.algolia.com/pricing/", { type: "web_fetch_tool_result_error", error_code: "url_not_in_prior_context" }),
    ...page("d", "https://typesense.org/", doc("https://typesense.org/", "other")),
  ] }];
  const out = pageTextExport(BATCH, [r], ["algolia.com/PRICING", "trust.algolia.com"]);
  assert.deepEqual(out.runs[0].pages.map((p) => [p.ok, p.chars, p.text, p.error]), [
    [true, 9, "Grow Plus", undefined],
    [true, 0, "", undefined],
    [false, 0, "", "url_not_in_prior_context"],
  ]);
});
