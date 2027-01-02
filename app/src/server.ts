import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { parseReadoutLogins, signIn } from "./access.js";
import { chatTurn } from "./console/chat.js";
import { runsInBatch } from "./console/tools.js";
import { createClaudeApiLane } from "./engine/lanes/claudeApi.js";
import { createWhatIfLane } from "./engine/lanes/whatIf.js";
import { loadWhatIfs, whatIfLaneName } from "./engine/whatif.js";
import { Runner } from "./engine/runner.js";
import { runEvidence } from "./engine/evidence.js";
import { pageTextExport } from "./engine/pageReads.js";
import { runDetails, runDetailsText } from "./engine/runDetails.js";
import { strengthsExport } from "./engine/strengths.js";
import { summarizeCosts, summarizeStage1 } from "./engine/summary.js";
import { storeFromEnv } from "./store/fileStore.js";
import { buildReadout, listReadoutPages, listReadouts, loadReadoutFile, loadReadoutPage } from "./readout/model.js";
import { renderIndex, renderPage, renderPilot, renderReadout } from "./readout/render.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");

const store = await storeFromEnv();
await store.init();

const model = process.env.RUN_MODEL ?? "claude-opus-5-5";
const whatIfs = loadWhatIfs(path.join(appRoot, "whatif"));
const lanes = {
  "claude-api-web": createClaudeApiLane({ model }),
  ...Object.fromEntries(whatIfs.map((whatIf) => [whatIfLaneName(whatIf.id), createWhatIfLane({ whatIf, model })])),
};
const runner = new Runner(store, lanes, Number(process.env.RUN_CONCURRENCY ?? 3));

// Pick up batches a restart cut off, now and every minute. During a deploy the old instance may still
// be working for a while, so a batch is only taken over once its owner has been silent for 3 minutes.
const resume = async () => {
  try {
    for (const b of await runner.resumeBatches()) {
      console.log(`Resumed batch ${b.batchId}: ${b.toSend} runs left.`);
      b.done.catch((err) => console.error(`Batch ${b.batchId} stopped:`, err));
    }
  } catch (err) {
    console.error("Could not check for batches to resume:", err);
  }
};
void resume();
setInterval(resume, 60_000).unref();

const readoutsDir = process.env.READOUTS_DIR ?? path.join(appRoot, "readouts");
const ctx = { store, runner, casesDir: process.env.CASES_DIR ?? path.join(appRoot, "cases"), whatIfs };

const app = new Hono();
app.get("/healthz", (c) => c.text("ok"));

const password = process.env.OPERATOR_PASSWORD;
const deployed = Boolean(process.env.RAILWAY_ENVIRONMENT || process.env.NODE_ENV === "production");
if (!password && deployed) {
  throw new Error("OPERATOR_PASSWORD must be set when deployed.");
}
if (password) {
  const operator = { username: process.env.OPERATOR_USER ?? "operator", password };
  const known = [...(await listReadoutPages(readoutsDir)), ...(await listReadouts(readoutsDir))];
  app.use("*", ...signIn(operator, parseReadoutLogins(process.env.READOUT_LOGINS, known, operator)));
} else {
  console.warn("OPERATOR_PASSWORD is not set: listening on 127.0.0.1 only.");
}

app.post("/api/chat", async (c) => {
  const body = await c.req.json<{ messages: unknown[] }>();
  if (!Array.isArray(body.messages) || body.messages.length === 0) return c.json({ error: "messages required" }, 400);
  try {
    const result = await chatTurn(ctx, body.messages as never);
    return c.json(result);
  } catch (err) {
    console.error(err);
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.get("/api/vendors", async (c) => c.json(await store.listVendors()));
app.get("/api/vendors/:id/stage1", async (c) => {
  const runs = await store.listRuns({ vendorId: c.req.param("id"), stage: 1 });
  const vendor = await store.getVendor(c.req.param("id"));
  return c.json(summarizeStage1(runs, await store.listScores(runs.map((r) => r.id)), vendor ?? undefined));
});
app.get("/api/vendors/:id/costs", async (c) => {
  const runs = await store.listRuns({ vendorId: c.req.param("id") });
  return c.json(summarizeCosts(runs, await store.listScores(runs.map((r) => r.id))));
});
app.get("/api/runs/:id/details", async (c) => {
  const run = await store.getRun(c.req.param("id"));
  if (!run) return c.text("not found", 404);
  const vendor = await store.getVendor(run.vendorId);
  const evidence = vendor ? runEvidence(run, vendor) : undefined;
  return c.req.query("format") === "json" ? c.json({ ...runDetails(run), evidence }) : c.text(runDetailsText(runDetails(run), evidence));
});
app.get("/api/runs/:id", async (c) => {
  const run = await store.getRun(c.req.param("id"));
  return run ? c.json(run) : c.json({ error: "not found" }, 404);
});

/** Downloads a stage 1 batch's answers, scores and strengths as one file, to check the counts by hand. Free. */
app.get("/api/vendors/:id/batches/:batch/strengths", async (c) => {
  const b = runsInBatch(await store.listRuns({ vendorId: c.req.param("id"), stage: 1 }), c.req.param("batch"));
  if ("error" in b) return c.json({ error: b.error }, 404);
  c.header("Content-Disposition", `attachment; filename="strengths-${b.batchId.slice(0, 8)}.json"`);
  return c.json(strengthsExport(b.batchId, b.runs, await store.listScores(b.runs.map((r) => r.id))));
});

/** Downloads the page text a batch's agents received from the addresses named in ?match= (repeat it for more). Free. */
app.get("/api/batches/:batch/pages", async (c) => {
  const match = (c.req.queries("match") ?? []).filter((m) => m.trim());
  if (!match.length) return c.json({ error: "Add ?match= with part of an address, for example ?match=algolia.com/pricing" }, 400);
  const all = (await Promise.all((await store.listVendors()).map((v) => store.listRuns({ vendorId: v.id })))).flat();
  const b = runsInBatch(all, c.req.param("batch"));
  if ("error" in b) return c.json({ error: b.error }, 404);
  c.header("Content-Disposition", `attachment; filename="pages-${b.batchId.slice(0, 8)}.json"`);
  return c.json(pageTextExport(b.batchId, b.runs, match));
});

// The readout for a vendor's leadership and its pilot offer screen (docs/strategy/demo-must-prove.md).
app.get("/readout", async (c) => c.html(renderIndex(await listReadoutPages(readoutsDir), await listReadouts(readoutsDir))));
app.get("/readout/:slug", (c) => c.redirect(`/readout/${c.req.param("slug")}/`));
const readout = async (slug: string) => {
  const file = await loadReadoutFile(readoutsDir, slug);
  return file ? buildReadout(file, store) : null;
};
app.get("/readout/:slug/", async (c) => {
  const page = await loadReadoutPage(readoutsDir, c.req.param("slug"));
  if (page) return c.html(renderPage(page));
  const r = await readout(c.req.param("slug"));
  return r ? c.html(renderReadout(r)) : c.text("not found", 404);
});
app.get("/readout/:slug/pilot", async (c) => {
  const r = await readout(c.req.param("slug"));
  return r ? c.html(renderPilot(r)) : c.text("not found", 404);
});
app.get("/api/readouts/:slug", async (c) => {
  const r = await readout(c.req.param("slug"));
  return r ? c.json(r) : c.json({ error: "not found" }, 404);
});

app.get("/", async (c) => c.html(await readFile(path.join(here, "public", "index.html"), "utf8")));

const port = Number(process.env.PORT ?? 3000);
serve({ fetch: app.fetch, port, hostname: password ? "0.0.0.0" : "127.0.0.1" });
console.log(`Console on http://localhost:${port}`);
