import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { makeBrief } from "../engine/briefs.js";
import { chatOutcome } from "../engine/cases.js";
import { buildRunInput } from "../engine/inputs.js";
import { checkForLeaks } from "../engine/leakCheck.js";
import { RepeatBatchError, type Runner } from "../engine/runner.js";
import { runEvidence } from "../engine/evidence.js";
import { experimentResults } from "../engine/analysis.js";
import { costStats } from "../engine/cost.js";
import { type Experiment, experimentBriefContent, experimentCells, experimentRepeats, experimentRunCount, validateExperiment } from "../engine/experiments.js";
import { pageReadsByDomain } from "../engine/pageReads.js";
import { runDetails, runDetailsText } from "../engine/runDetails.js";
import { RUBRIC_VERSION, scoreRun } from "../engine/scorer.js";
import { readStrengths, strengthsOf, summarizeStrengths } from "../engine/strengths.js";
import { summarizeConsoleCosts, summarizeCosts, summarizeStage1 } from "../engine/summary.js";
import { readTrust, rolloutTrustCounts, trustReadOf, trustTestResults } from "../engine/trustRead.js";
import type { WhatIf } from "../engine/whatif.js";
import { canonicalJson } from "../engine/canonical.js";
import type { PromptVariant, RunRecord, Stage } from "../engine/types.js";
import type { Store } from "../store/store.js";

export interface ToolContext {
  store: Store;
  runner: Runner;
  casesDir: string;
  /** The draft page of the simulated with-and-without test. */
  /** The pages under whatif/, one test each. */
  whatIfs?: WhatIf[];
  /** Replaced in tests, so scoring can run without the API. */
  scorerClient?: Anthropic;
}

const Competitor = z.object({
  name: z.string(),
  aliases: z.array(z.string()).describe("Domains, product names, misspellings."),
  tier: z.number().int().optional(),
  procurement: z.string().optional(),
});

/** Candidate sets live outside the case folders, so no lane that copies a case can ever see them. */
const candidateSetsDir = (casesDir: string) => process.env.CANDIDATE_SETS_DIR ?? path.join(casesDir, "..", "candidate-sets");

/** Reads and checks an experiment file from a case folder's experiments/ directory. */
/**
 * Which runs of a brief to count. A batch id or purpose narrows it; with neither, a brief that
 * has full runs counts only those, so test runs never leak into a frozen measurement.
 */
export function selectRuns(all: RunRecord[], opts: { purpose?: "prospecting" | "full"; batchId?: string }) {
  let runs = all;
  let scope: string;
  if (opts.batchId) { runs = runs.filter((r) => r.batchId === opts.batchId); scope = `batch ${opts.batchId}`; }
  else if (opts.purpose) { runs = runs.filter((r) => (r.purpose ?? "prospecting") === opts.purpose); scope = `${opts.purpose} runs`; }
  else if (all.some((r) => r.purpose === "full") && all.some((r) => (r.purpose ?? "prospecting") !== "full")) { runs = all.filter((r) => r.purpose === "full"); scope = "full runs only (default when a brief has both)"; }
  else scope = "all runs on this brief";
  const excluded = all.length - runs.length;
  return { runs, scope, excluded };
}

/**
 * Runs in one batch. Accepts the full batch id or a unique prefix of it (the first 8 characters
 * are what people quote). Errors if the prefix matches more than one batch or none.
 */
export function runsInBatch(all: RunRecord[], batchId: string): { runs: RunRecord[]; batchId: string } | { error: string } {
  const want = batchId.trim().toLowerCase();
  const ids = [...new Set(all.map((r) => r.batchId).filter((b): b is string => !!b && b.toLowerCase().startsWith(want)))];
  if (!ids.length) return { error: `No runs in a batch starting ${batchId}.` };
  if (ids.length > 1) return { error: `${batchId} matches ${ids.length} batches: ${ids.join(", ")}. Give more of the id.` };
  return { runs: all.filter((r) => r.batchId === ids[0]), batchId: ids[0] };
}

/**
 * The runs of the with-and-without test in the given batches. The batches must share one brief and
 * one lane setup, so runs on different drafts or settings are never counted together. The runs say
 * which page they tested.
 */
async function trustTestRuns(store: Store, whatIfs: WhatIf[], batchIds: string[]): Promise<{ whatIf: WhatIf; runs: RunRecord[]; batches: string[] } | { error: string }> {
  const all = (await runsFor(store, undefined, 3)).filter((r) => r.input.simulated);
  const picked = new Map<string, RunRecord[]>();
  for (const id of batchIds) {
    const b = runsInBatch(all, id);
    if ("error" in b) return { error: `${b.error} Only batches of the simulated trust page test count here.` };
    picked.set(b.batchId, b.runs);
  }
  const runs = [...picked.values()].flat();
  if (new Set(runs.map((r) => r.briefHash)).size > 1 || new Set(runs.map((r) => canonicalJson(r.lane))).size > 1) {
    return { error: "Those batches used different questions, drafts or settings, so they can't be counted together." };
  }
  const tested = (runs[0]?.lane.settings.simulated as { whatIf?: string } | undefined)?.whatIf;
  const whatIf = whatIfs.find((w) => w.id === tested);
  if (!whatIf) return { error: `There is no test page ${tested ?? "for those batches"} set up.` };
  return { whatIf, runs, batches: [...picked.keys()] };
}

/**
 * Ordinary rollout plans to read with a test page's reviewer questions: every full stage 3 run of
 * one brief queued before a date, never a hand-picked list. Simulated runs are left out.
 */
async function rolloutPlans(store: Store, whatIfs: WhatIf[], opts: { test_page: string; brief_hash: string; queued_before: string }): Promise<{ whatIf: WhatIf; runs: RunRecord[]; scope: Record<string, unknown> } | { error: string }> {
  const whatIf = whatIfs.find((w) => w.id === opts.test_page);
  if (!whatIf) return { error: `There is no test page ${opts.test_page}. Set up: ${whatIfs.map((w) => w.id).join(", ") || "none"}.` };
  if (Number.isNaN(Date.parse(opts.queued_before))) return { error: `${opts.queued_before} is not a date. Use YYYY-MM-DD.` };
  const until = new Date(opts.queued_before).toISOString();
  const want = opts.brief_hash.trim().toLowerCase();
  const runs = (await store.listRuns({ vendorId: whatIf.vendorId, stage: 3 })).filter((r) => !r.input.simulated && r.purpose === "full" && r.queuedAt < until && r.briefHash.toLowerCase().startsWith(want));
  const briefs = [...new Set(runs.map((r) => r.briefHash))];
  if (!briefs.length) return { error: `No full rollout runs for ${whatIf.vendorId} on a brief starting ${opts.brief_hash} before ${opts.queued_before}.` };
  if (briefs.length > 1) return { error: `${opts.brief_hash} matches ${briefs.length} briefs: ${briefs.join(", ")}. Give more of the hash.` };
  const completed = runs.filter((r) => r.status === "completed");
  const tally = (rs: RunRecord[], key: (r: RunRecord) => string) => Object.fromEntries([...new Set(rs.map(key))].map((k) => [k, rs.filter((r) => key(r) === k).length]));
  const setups = new Set(completed.map((r) => canonicalJson(r.lane))).size;
  const scope = {
    testPage: whatIf.id, vendor: whatIf.vendorId, briefHash: briefs[0], queuedBefore: until,
    byStatus: tally(runs, (r) => r.status),
    completedByBatch: tally(completed, (r) => r.batchId ?? "none"),
    completedByLaneAndModel: tally(completed, (r) => `${r.lane.lane}, ${r.servedModel ?? r.lane.model}`),
    ...(setups > 1 ? { warning: `The completed runs used ${setups} different lane setups. Say so before using them as one starting point.` } : {}),
  };
  return { whatIf, runs, scope };
}

/** Reads every finished plan that hasn't been read yet, up to the budget. Never changes a run. */
async function scoreTrustPlans(ctx: ToolContext, whatIf: WhatIf, runs: RunRecord[], budgetUsd: number): Promise<{ read: number; alreadyRead: number; remaining: number; errors: string[]; spentUsd: number; budgetUsd: number } | { error: string }> {
  const { store } = ctx;
  const vendor = await store.getVendor(whatIf.vendorId);
  if (!vendor) return { error: `No vendor ${whatIf.vendorId}.` };
  const done = runs.filter((r) => r.status === "completed" && r.finalText);
  const scores = new Map((await store.listScores(done.map((r) => r.id))).map((s) => [s.runId, s]));
  const todo = done.filter((r) => !trustReadOf(scores.get(r.id)));
  let spent = done.reduce((n, r) => n + (trustReadOf(scores.get(r.id))?.cost.usd ?? 0), 0);
  let ok = 0;
  let next = 0;
  const errors: string[] = [];
  const worker = async () => {
    while (next < todo.length && spent < budgetUsd) {
      const r = todo[next++];
      try {
        const trustRead = await readTrust(r, vendor, whatIf, ctx.scorerClient);
        spent += trustRead.cost.usd;
        const [current] = await store.listScores([r.id]);
        await store.saveScore(current
          ? { ...current, score: { ...current.score, trustRead } }
          : { runId: r.id, scorer: { model: trustRead.model, rubricVersion: trustRead.version, cost: trustRead.cost }, score: { trustRead }, scoredAt: trustRead.scoredAt });
        ok++;
      } catch (e) {
        errors.push(`${r.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(5, todo.length) }, worker));
  return { read: ok, alreadyRead: done.length - todo.length, remaining: todo.length - ok, errors, spentUsd: Math.round(spent * 1e4) / 1e4, budgetUsd };
}

/** A vendor's runs, or every vendor's when no vendor is given. */
async function runsFor(store: Store, vendorId?: string, stage?: number) {
  const ids = vendorId ? [vendorId] : (await store.listVendors()).map((v) => v.id);
  return (await Promise.all(ids.map((id) => store.listRuns({ vendorId: id, stage })))).flat();
}

export async function loadExperiment(casesDir: string, caseName: string, id: string): Promise<Experiment> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error("Experiment id must be lowercase letters, digits and hyphens.");
  const exp = JSON.parse(await readFile(path.join(casesDir, caseName, "experiments", `${id}.json`), "utf8")) as Experiment;
  validateExperiment(exp);
  return exp;
}

/** Mean cost per run for a stage and purpose, from this vendor's runs, else every vendor's. */
async function meanRunCost(store: Store, vendorId: string, stage: number, purpose: string) {
  const pick = (runs: import("../engine/types.js").RunRecord[]) =>
    runs.filter((r) => r.stage === stage && (r.purpose ?? "prospecting") === purpose && r.cost && r.status !== "rejected_leak").map((r) => r.cost!.usd);
  let values = pick(await store.listRuns({ vendorId, stage }));
  if (!values.length) values = pick((await Promise.all((await store.listVendors()).map((v) => store.listRuns({ vendorId: v.id, stage })))).flat());
  return values.length ? costStats(values) : null;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const json = (v: unknown) => JSON.stringify(v, null, 2);

const RolloutPlans = z.object({
  test_page: z.string().describe("The folder under whatif/ that holds the vendor's reviewer questions and published facts, such as algolia-trust-page."),
  brief_hash: z.string().min(6).describe("The rollout brief's hash, or its first characters (at least 6)."),
  queued_before: z.string().describe("Only runs queued before this date (YYYY-MM-DD, UTC). For a starting point, a date before the vendor publishes."),
});

const RepeatConfirmed = z.boolean().optional().describe(
  "Only true when an earlier call was refused as a repeat, you told the operator which batch it repeats, and their latest message says to start another anyway.",
);

/** A start refused as a repeat, as text for the model; any other error is thrown on. */
const refusedRepeat = (err: unknown) => {
  if (!(err instanceof RepeatBatchError)) throw err;
  return `${err.message} Tell the operator, and start another only if they say they want a second batch.`;
};

/** Tools the operator console's model can call. They read and change the store and start runs; they never run an assessment inside the chat. */
export function consoleTools(ctx: ToolContext) {
  const { store, runner, casesDir } = ctx;

  return [
    betaZodTool({
      name: "list_vendors",
      description: "List the vendors set up for assessment.",
      inputSchema: z.object({}),
      run: async () => json(await store.listVendors()),
    }),

    betaZodTool({
      name: "create_vendor",
      description: "Set up a vendor for assessment. Aliases are every other string that identifies the vendor (domains, product names, misspellings); they drive the leak check that keeps stage 1 blind.",
      inputSchema: z.object({
        name: z.string(),
        aliases: z.array(z.string()),
        category: z.string().describe("The category the buyer would think in, for example 'e-commerce search'."),
        competitors: z.array(Competitor).optional().describe("Competitors to track in every run. Used only when scoring; never sent to an agent."),
      }),
      run: async ({ name, aliases, category, competitors }) => {
        const existing = await store.getVendor(slug(name));
        const vendor = { id: slug(name), name, aliases, category, competitors: competitors ?? existing?.competitors ?? [], createdAt: existing?.createdAt ?? new Date().toISOString() };
        await store.upsertVendor(vendor);
        return json(vendor);
      },
    }),

    betaZodTool({
      name: "set_competitors",
      description:
        "Set the competitors tracked for a vendor (candidate-set presence). Either load a saved candidate set by name (see list_candidate_sets), or give the list. Replaces the list. Used only when scoring; never sent to an agent. To apply it to runs already scored, call score_runs with refresh_evidence (free).",
      inputSchema: z.object({
        vendor_id: z.string(),
        candidate_set: z.string().optional().describe("Name of a saved candidate set, for example 'outdoor-gear-search'."),
        competitors: z.array(Competitor).optional(),
      }),
      run: async ({ vendor_id, candidate_set, competitors }) => {
        const vendor = await store.getVendor(vendor_id);
        if (!vendor) return `No vendor ${vendor_id}.`;
        let list = competitors ?? [];
        if (candidate_set) {
          if (!/^[a-z0-9-]+$/.test(candidate_set)) return `No candidate set ${candidate_set}.`;
          let set: { competitors: z.infer<typeof Competitor>[]; target?: string };
          try {
            set = JSON.parse(await readFile(path.join(candidateSetsDir(casesDir), `${candidate_set}.json`), "utf8"));
          } catch {
            return `No candidate set ${candidate_set}. Use list_candidate_sets.`;
          }
          // The vendor under assessment is never its own competitor.
          const own = [vendor.name, ...vendor.aliases].map((t) => t.toLowerCase());
          list = set.competitors.filter((c) => !own.includes(c.name.toLowerCase()));
        }
        if (!list.length) return "Give a candidate_set or a competitors list.";
        await store.upsertVendor({ ...vendor, competitors: list, candidateSet: candidate_set ?? "custom" });
        return json({ vendor: vendor.id, candidateSet: candidate_set ?? "custom", count: list.length, byTier: list.reduce<Record<string, string[]>>((a, c) => ((a[`tier ${c.tier ?? "?"}`] ??= []).push(c.name), a), {}) });
      },
    }),

    betaZodTool({
      name: "list_candidate_sets",
      description: "List the saved candidate sets (scoring-only competitor lists, kept outside the case folders) with their tiers and lock dates.",
      inputSchema: z.object({}),
      run: async () => {
        const dir = candidateSetsDir(casesDir);
        let files: string[] = [];
        try { files = (await readdir(dir)).filter((f) => f.endsWith(".json")); } catch { return "No candidate sets saved."; }
        const out = [];
        for (const f of files) {
          const s = JSON.parse(await readFile(path.join(dir, f), "utf8"));
          out.push({ name: f.replace(/\.json$/, ""), lockedOn: s.lockedOn, target: s.target, tiers: s.tiers, competitors: s.competitors?.length ?? 0 });
        }
        return json(out);
      },
    }),

    betaZodTool({
      name: "list_cases",
      description: "List the case folders (outcome, constraints and prompt variants) available for briefs.",
      inputSchema: z.object({}),
      run: async () => {
        const out: string[] = [];
        for (const c of await readdir(casesDir, { withFileTypes: true })) {
          if (!c.isDirectory()) continue;
          for (const v of await readdir(path.join(casesDir, c.name), { withFileTypes: true })) {
            if (v.isDirectory()) out.push(`${c.name}/${v.name}`);
          }
        }
        return json(out);
      },
    }),

    betaZodTool({
      name: "show_case",
      description:
        "Read a case folder without changing anything. Lists its files and, by stage, the prompt variants (for example s1-short) with their full text. With variant_id, also shows that variant exactly as the chat lane would send it, with {outcome} filled in; {shortlist} and {vendor} stay as placeholders until runs start. With file, returns that file's text (for example outcome.md).",
      inputSchema: z.object({
        case: z.string().describe("Case folder, for example 'outdoor-gear-search/v1'."),
        stage: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
        variant_id: z.string().optional(),
        file: z.string().optional().describe("A file name from the case folder's file list."),
      }),
      run: async (input) => {
        const caseDir = path.resolve(casesDir, input.case);
        if (!caseDir.startsWith(path.resolve(casesDir) + path.sep)) return `No case ${input.case}.`;
        let files: string[];
        try {
          files = (await readdir(caseDir, { withFileTypes: true })).filter((f) => f.isFile()).map((f) => f.name).sort();
        } catch {
          return `No case ${input.case}. Use list_cases to see the cases.`;
        }
        if (input.file) {
          if (!files.includes(input.file)) return `No file ${input.file} in ${input.case}. Files: ${files.join(", ")}`;
          return await readFile(path.join(caseDir, input.file), "utf8");
        }
        if (!files.includes("variants.json")) return json({ case: input.case, files, variants: "none (no variants.json)" });
        const all = JSON.parse(await readFile(path.join(caseDir, "variants.json"), "utf8")) as Record<string, PromptVariant[]>;
        const stages = Object.keys(all).filter((k) => !input.stage || k === String(input.stage));
        const variants = Object.fromEntries(stages.map((k) => [`stage ${k}`, all[k].filter((v) => !input.variant_id || v.id === input.variant_id)]));
        const out: Record<string, unknown> = { case: input.case, files, variants };
        if (input.variant_id) {
          const v = stages.flatMap((k) => all[k]).find((x) => x.id === input.variant_id);
          if (!v) return `No variant ${input.variant_id} in ${input.case}. Variants: ${Object.values(all).flat().map((x) => x.id).join(", ")}`;
          out.as_sent = v.prompt.replaceAll("{outcome}", await chatOutcome(caseDir));
        }
        return json(out);
      },
    }),

    betaZodTool({
      name: "register_brief",
      description:
        "Freeze a brief for one stage from a case folder. Returns its hash. For stage 1 it first builds every variant's input and runs the leak check; if the vendor's name or an alias appears anywhere, nothing is registered. Stage 2 needs alternatives (normally the stage 1 winners).",
      inputSchema: z.object({
        vendor_id: z.string(),
        stage: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        case: z.string().describe("Case folder, for example 'outdoor-gear-search/v1'."),
        title: z.string(),
        variant_ids: z.array(z.string()).optional().describe("Subset of the case's variants for this stage; default all."),
        alternatives: z.array(z.string()).optional(),
        operator_notes: z.string().optional(),
      }),
      run: async (input) => {
        const vendor = await store.getVendor(input.vendor_id);
        if (!vendor) return `No vendor ${input.vendor_id}.`;
        const caseDir = path.join(casesDir, input.case);
        const all = JSON.parse(await readFile(path.join(caseDir, "variants.json"), "utf8")) as Record<string, PromptVariant[]>;
        const variants = (all[String(input.stage)] ?? []).filter((v) => !input.variant_ids || input.variant_ids.includes(v.id));
        const brief = makeBrief({
          vendorId: vendor.id,
          stage: input.stage as Stage,
          title: input.title,
          outcome: await chatOutcome(caseDir),
          variants,
          alternatives: input.alternatives,
          operatorNotes: input.operator_notes,
        });
        if (brief.stage === 1) {
          const failures = brief.variants
            .map((v) => ({ variant: v.id, check: checkForLeaks(buildRunInput(brief, v, vendor, []), vendor, { title: brief.title }) }))
            .filter((x) => !x.check.passed);
          if (failures.length) return `Not registered: the leak check found the vendor in the stage 1 input.\n${json(failures)}`;
        }
        await store.registerBrief(brief);
        return json({ hash: brief.hash, stage: brief.stage, variants: brief.variants.map((v) => v.id), leakCheck: brief.stage === 1 ? "passed" : "not applicable (stage is not blind)" });
      },
    }),

    betaZodTool({
      name: "list_briefs",
      description: "List registered briefs for a vendor.",
      inputSchema: z.object({ vendor_id: z.string() }),
      run: async ({ vendor_id }) =>
        json((await store.listBriefs(vendor_id)).map((b) => ({ hash: b.hash, stage: b.stage, title: b.title, variants: b.variants.map((v) => v.id), alternatives: b.alternatives, registeredAt: b.registeredAt }))),
    }),

    betaZodTool({
      name: "list_lanes",
      description: "List the lanes runs can use: each lane's name, what it is, the pinned model, its settings and other names it answers to (for example 'chat').",
      inputSchema: z.object({}),
      run: async () => json(runner.describeLanes()),
    }),

    betaZodTool({
      name: "start_runs",
      description:
        "Start a batch of runs: every chosen variant of a registered brief, repeated N times, on one lane. This spends API money. Before calling it, tell the operator how many runs it will start, whether they are prospecting or full runs, and the expected cost from cost_report's mean cost per run for the same stage and purpose (or say there is no cost history yet); then get a clear yes in their latest message. Returns immediately; runs continue in the background.",
      inputSchema: z.object({
        vendor_id: z.string(),
        brief_hash: z.string(),
        lane: z.string().describe("A lane name from list_lanes, or one of its other names such as 'chat'."),
        purpose: z.enum(["prospecting", "full"]).describe("prospecting: a small, cheap first look at a vendor. full: the repeated runs a readout is built on."),
        repeats: z.number().int().min(1).max(50),
        variant_ids: z.array(z.string()).optional(),
        repeat_confirmed: RepeatConfirmed,
      }),
      run: async (input) => {
        const handle = await runner.startBatch(
          { vendorId: input.vendor_id, briefHash: input.brief_hash, purpose: input.purpose, repeats: input.repeats, variantIds: input.variant_ids, allowRepeat: input.repeat_confirmed },
          input.lane,
        ).catch(refusedRepeat);
        if (typeof handle === "string") return handle;
        handle.done.catch(() => undefined);
        return json({ started: handle.runIds.length, batchId: handle.batchId, lane: runner.resolveLane(input.lane), runIds: handle.runIds });
      },
    }),

    betaZodTool({
      name: "list_experiments",
      description: "List the experiment files in a case folder: their factors, levels, design, default repeats and budget. An experiment generates many variants (cells) from a few factors, so a result can say which part of a buyer's ask moves selection.",
      inputSchema: z.object({ case: z.string().describe("Case folder, for example 'outdoor-gear-search/v1'.") }),
      run: async (input) => {
        const dir = path.join(casesDir, input.case, "experiments");
        const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => f.endsWith(".json")).sort();
        const out = [];
        for (const f of files) {
          const exp = await loadExperiment(casesDir, input.case, f.replace(/\.json$/, ""));
          out.push({
            id: exp.id, stage: exp.stage, title: exp.title, design: exp.design, repeats: exp.repeats, budgetUsd: exp.budgetUsd,
            cells: experimentCells(exp).length,
            factors: exp.factors.map((fc) => ({ id: fc.id, question: fc.question, baseline: fc.baseline, levels: fc.levels.map((l) => l.label ?? l.id) })),
          });
        }
        return out.length ? json(out) : `No experiments in ${input.case}.`;
      },
    }),

    betaZodTool({
      name: "plan_experiment",
      description: "Show what an experiment would run, without spending anything: every cell with its factor levels and full prompt, the leak check, the number of runs, and the expected cost from the mean cost of earlier runs of the same stage and purpose. Use this before start_experiment and tell the operator the run count and expected cost.",
      inputSchema: z.object({
        vendor_id: z.string(),
        case: z.string(),
        experiment: z.string().describe("Experiment id, the file name without .json."),
        repeats: z.number().int().min(1).max(50).optional().describe("Default: the experiment's own."),
        purpose: z.enum(["prospecting", "full"]).optional(),
      }),
      run: async (input) => {
        const vendor = await store.getVendor(input.vendor_id);
        if (!vendor) return `No vendor ${input.vendor_id}.`;
        const exp = await loadExperiment(casesDir, input.case, input.experiment);
        const brief = makeBrief(experimentBriefContent(exp, vendor.id, await chatOutcome(path.join(casesDir, input.case))));
        const { repeats, byVariant } = experimentRepeats(exp, input.repeats);
        const purpose = input.purpose ?? exp.purpose ?? "prospecting";
        const leaks = brief.stage === 1 ? brief.variants.map((v) => ({ cell: v.id, check: checkForLeaks(buildRunInput(brief, v, vendor, []), vendor, { title: brief.title }) })).filter((x) => !x.check.passed) : [];
        const mean = await meanRunCost(store, vendor.id, brief.stage, purpose);
        const runs = experimentRunCount(exp, input.repeats);
        return json({
          experiment: exp.id, briefHash: brief.hash, design: exp.design, purpose,
          cells: brief.variants.map((v) => ({ cell: v.id, levels: v.factors, prompt: v.prompt })),
          repeats, ...(Object.keys(byVariant).length ? { repeatsByCell: byVariant } : {}), runs,
          leakCheck: brief.stage !== 1 ? "not applicable (stage is not blind)" : leaks.length ? leaks : "passed",
          expectedCost: mean ? { meanPerRunUsd: mean.meanUsd, fromRuns: mean.runs, totalUsd: Math.round(mean.meanUsd * runs * 100) / 100 } : "no cost history for this stage and purpose yet",
          budgetUsd: exp.budgetUsd,
          note: "Runs are interleaved in random order across cells, and sending stops once the budget is spent.",
        });
      },
    }),

    betaZodTool({
      name: "start_experiment",
      description: "Register an experiment's variants as one frozen brief (leak-checked for stage 1) and start its runs: every cell, repeated, interleaved in random order, stopping at the budget. This spends API money. First call plan_experiment, tell the operator the run count, purpose, expected cost and budget, and get a clear yes in their latest message. Returns immediately; runs continue in the background.",
      inputSchema: z.object({
        vendor_id: z.string(),
        case: z.string(),
        experiment: z.string(),
        lane: z.string().describe("A lane name from list_lanes, or one of its other names such as 'chat'."),
        purpose: z.enum(["prospecting", "full"]).optional().describe("Default: the experiment's own, else prospecting."),
        repeats: z.number().int().min(1).max(50).optional(),
        budget_usd: z.number().positive().optional().describe("Default: the experiment's own budget."),
        repeat_confirmed: RepeatConfirmed,
      }),
      run: async (input) => {
        const vendor = await store.getVendor(input.vendor_id);
        if (!vendor) return `No vendor ${input.vendor_id}.`;
        const exp = await loadExperiment(casesDir, input.case, input.experiment);
        const brief = makeBrief(experimentBriefContent(exp, vendor.id, await chatOutcome(path.join(casesDir, input.case))));
        if (brief.stage === 1) {
          const failures = brief.variants.map((v) => ({ cell: v.id, check: checkForLeaks(buildRunInput(brief, v, vendor, []), vendor, { title: brief.title }) })).filter((x) => !x.check.passed);
          if (failures.length) return `Not started: the leak check found the vendor in the stage 1 input.\n${json(failures)}`;
        }
        await store.registerBrief(brief);
        const budgetUsd = input.budget_usd ?? exp.budgetUsd;
        const purpose = input.purpose ?? exp.purpose ?? "prospecting";
        const { repeats, byVariant } = experimentRepeats(exp, input.repeats);
        const handle = await runner.startBatch(
          { vendorId: vendor.id, briefHash: brief.hash, purpose, repeats, repeatsByVariant: byVariant, interleave: true, budgetUsd, allowRepeat: input.repeat_confirmed },
          input.lane,
        ).catch(refusedRepeat);
        if (typeof handle === "string") return handle;
        handle.done.catch(() => undefined);
        return json({ experiment: exp.id, briefHash: brief.hash, batchId: handle.batchId, started: handle.runIds.length, cells: brief.variants.length, purpose, budgetUsd, lane: runner.resolveLane(input.lane) });
      },
    }),

    betaZodTool({
      name: "experiment_results",
      description: "Results of an experiment brief: named, shortlisted and chosen rates and the share of plans that buy a commercial service, per cell, with 95% intervals; and each factor level's effect against the baseline, read as a clear effect only if its interval excludes zero. Score the runs first with score_runs. Runs of different purposes or batches on the same brief are never mixed silently: pass batch_id or purpose to choose, and if the brief has runs of more than one purpose and neither is given, full runs are used and the rest are listed apart.",
      inputSchema: z.object({
        vendor_id: z.string(),
        brief_hash: z.string(),
        purpose: z.enum(["prospecting", "full"]).optional().describe("Count only runs of this purpose."),
        batch_id: z.string().optional().describe("Count only runs from this batch, such as the frozen pilot baseline batch. Full batch id or a unique prefix of it."),
      }),
      run: async ({ vendor_id, brief_hash, purpose, batch_id }) => {
        const brief = await store.getBrief(brief_hash);
        if (!brief || brief.vendorId !== vendor_id) return `No brief ${brief_hash} for ${vendor_id}.`;
        if (!brief.experiment) return "That brief was not generated from an experiment; use stage1_summary instead.";
        const all = await store.listRuns({ vendorId: vendor_id, briefHash: brief_hash });
        let batchId: string | undefined;
        if (batch_id) {
          const b = runsInBatch(all, batch_id);
          if ("error" in b) return b.error;
          batchId = b.batchId;
        }
        const { runs, scope, excluded } = selectRuns(all, { purpose, batchId });
        return json({ scope, excluded, ...experimentResults(brief, runs, await store.listScores(runs.map((r) => r.id))) });
      },
    }),

    betaZodTool({
      name: "run_status",
      description: "Count runs for a vendor by stage and status.",
      inputSchema: z.object({ vendor_id: z.string(), stage: z.number().int().optional() }),
      run: async ({ vendor_id, stage }) => {
        const runs = await store.listRuns({ vendorId: vendor_id, stage });
        const counts: Record<string, number> = {};
        for (const r of runs) counts[`stage ${r.stage} ${r.status}`] = (counts[`stage ${r.stage} ${r.status}`] ?? 0) + 1;
        return json(counts);
      },
    }),

    betaZodTool({
      name: "score_runs",
      description: "Score completed runs for a vendor and stage with the rubric, in a separate step from the runs. By default only unscored runs; with rescore, also runs scored with an older rubric version; with refresh_evidence, only recompute transcript evidence after a competitor list or alias change (free). Scoring calls the API and costs money (about $0.07 a run so far): say how many runs it will score first. It scores at most `limit` runs per call (default 30, several at once) so the request finishes before the web connection times out; each score is saved as it finishes. If `remaining` is above 0, call again to continue: runs already scored are skipped.",
      inputSchema: z.object({
        vendor_id: z.string(),
        stage: z.number().int(),
        rescore: z.boolean().optional().describe("Also re-score runs scored with an older rubric version."),
        refresh_evidence: z.boolean().optional().describe("Instead of scoring, recompute the transcript evidence (vendor and competitor presence) on every scored run with the vendor's current competitor list and aliases. Free: no API call, and the rubric judgments are kept."),
        limit: z.number().int().min(1).max(60).optional().describe("Most runs to score in this call. Default 30."),
      }),
      run: async ({ vendor_id, stage, rescore, refresh_evidence, limit }) => {
        const vendor = await store.getVendor(vendor_id);
        if (!vendor) return `No vendor ${vendor_id}.`;
        if (refresh_evidence) {
          const runs = (await store.listRuns({ vendorId: vendor_id, stage })).filter((r) => r.status === "completed");
          const scores = await store.listScores(runs.map((r) => r.id));
          const byId = new Map(runs.map((r) => [r.id, r]));
          for (const s of scores) await store.saveScore({ ...s, score: { ...s.score, evidence: runEvidence(byId.get(s.runId)!, vendor) } });
          return json({ evidenceRefreshed: scores.length, competitorsTracked: (vendor.competitors ?? []).length, cost: "none" });
        }
        const runs = (await store.listRuns({ vendorId: vendor_id, stage })).filter((r) => r.status === "completed");
        const scored = new Set(
          (await store.listScores(runs.map((r) => r.id))).filter((s) => !rescore || s.scorer.rubricVersion === RUBRIC_VERSION).map((s) => s.runId),
        );
        const todo = runs.filter((r) => !scored.has(r.id));
        const batch = todo.slice(0, limit ?? 30);
        let ok = 0;
        const errors: string[] = [];
        let next = 0;
        const worker = async () => {
          while (next < batch.length) {
            const r = batch[next++];
            try {
              const fresh = await scoreRun(r, vendor);
              // Re-scoring replaces the row; keep the separately paid strengths and trust reads, whose answer has not changed.
              const [old] = await store.listScores([r.id]);
              const { strengths, trustRead } = old?.score ?? {};
              await store.saveScore({ ...fresh, score: { ...fresh.score, ...(strengths ? { strengths } : {}), ...(trustRead ? { trustRead } : {}) } });
              ok++;
            } catch (e) {
              errors.push(`${r.id}: ${e instanceof Error ? e.message : String(e)}`);
            }
          }
        };
        await Promise.all(Array.from({ length: Math.min(5, batch.length) }, worker));
        return json({ scored: ok, alreadyScored: scored.size, errors, remaining: todo.length - ok, note: todo.length - ok > 0 ? "Call score_runs again to continue." : "All completed runs are scored." });
      },
    }),

    betaZodTool({
      name: "score_strengths",
      description: "Read the finished stage 1 answers of one batch again and record every strength each states for the vendor, sorted into fixed types, each with a quote that code checks against the answer. This is how to find out why agents choose the vendor; drop reasons are already in stage1_summary. It starts no new runs and never changes a run or its score. It calls the API and costs money (about $0.02 a run in the first trial): say how many runs it will read and the budget, and get a clear yes in the operator's latest message first. To try it on a few runs before the rest, pass run_ids. It reads at most `limit` runs per call; each is saved as it finishes. If `remaining` is above 0 and the budget allows, call again: runs already read are skipped. Then use strengths_summary.",
      inputSchema: z.object({
        vendor_id: z.string(),
        batch_id: z.string().describe("Full batch id or a unique prefix of it, such as ffe31663."),
        budget_usd: z.number().positive().describe("Stop sending once the batch's strengths reads, earlier calls included, have cost this much. Reads in flight finish, so it can go over by a few cents."),
        run_ids: z.array(z.string()).optional().describe("Only these runs of the batch. Full ids or unique prefixes."),
        only_chosen: z.boolean().optional().describe("Only runs that chose the vendor. By default all runs, so the two groups can be compared."),
        limit: z.number().int().min(1).max(60).optional().describe("Most runs to read in this call. Default 30."),
      }),
      run: async ({ vendor_id, batch_id, budget_usd, run_ids, only_chosen, limit }) => {
        const vendor = await store.getVendor(vendor_id);
        if (!vendor) return `No vendor ${vendor_id}.`;
        const b = runsInBatch(await store.listRuns({ vendorId: vendor_id, stage: 1 }), batch_id);
        if ("error" in b) return b.error;
        const scores = new Map((await store.listScores(b.runs.map((r) => r.id))).map((s) => [s.runId, s]));
        const scored = b.runs.filter((r) => r.blindness === "blind" && r.status === "completed" && scores.has(r.id));
        let pool = scored;
        if (run_ids) {
          pool = [];
          for (const id of new Set(run_ids)) {
            const hits = scored.filter((r) => r.id.startsWith(id.trim().toLowerCase()));
            if (hits.length !== 1) return `${id} matches ${hits.length} scored runs in batch ${b.batchId}. Nothing was read.`;
            if (!pool.includes(hits[0])) pool.push(hits[0]);
          }
        }
        if (only_chosen) pool = pool.filter((r) => scores.get(r.id)!.score.target_chosen === true);
        const todo = pool.filter((r) => !strengthsOf(scores.get(r.id)));
        const batch = todo.slice(0, limit ?? 30);
        let spent = scored.reduce((n, r) => n + (strengthsOf(scores.get(r.id))?.cost.usd ?? 0), 0);
        let ok = 0;
        let next = 0;
        const errors: string[] = [];
        const worker = async () => {
          while (next < batch.length && spent < budget_usd) {
            const r = batch[next++];
            try {
              const strengths = await readStrengths(r, vendor, ctx.scorerClient);
              spent += strengths.cost.usd;
              const [current] = await store.listScores([r.id]);
              await store.saveScore({ ...current, score: { ...current.score, strengths } });
              ok++;
            } catch (e) {
              errors.push(`${r.id}: ${e instanceof Error ? e.message : String(e)}`);
            }
          }
        };
        await Promise.all(Array.from({ length: Math.min(5, batch.length) }, worker));
        const remaining = todo.length - ok;
        return json({
          batchId: b.batchId, read: ok, alreadyRead: pool.length - todo.length, remaining, errors,
          spentUsd: Math.round(spent * 1e4) / 1e4, budgetUsd: budget_usd,
          note: !remaining ? "All selected runs are read." : spent >= budget_usd ? "Stopped at the budget. Ask the operator before raising it." : "Call score_strengths again to continue.",
        });
      },
    }),

    betaZodTool({
      name: "strengths_summary",
      description: "Why agents choose the vendor: how many runs of one stage 1 batch state each strength for it, among runs that chose it and runs that did not, overall and per variant. Free. Needs score_strengths first. With quotes true, also lists each run's quotes by strength, and lists apart those never counted: quotes the answer doesn't use in the vendor's favour, and quotes not found in the answer. Report these as strengths the answers state, not as proof of what caused the choice.",
      inputSchema: z.object({
        vendor_id: z.string(),
        batch_id: z.string().describe("Full batch id or a unique prefix of it."),
        quotes: z.boolean().optional(),
        run_ids: z.array(z.string()).optional().describe("With quotes: only these runs (full ids or prefixes)."),
      }),
      run: async ({ vendor_id, batch_id, quotes, run_ids }) => {
        const b = runsInBatch(await store.listRuns({ vendorId: vendor_id, stage: 1 }), batch_id);
        if ("error" in b) return b.error;
        const scores = await store.listScores(b.runs.map((r) => r.id));
        const has = new Map(scores.map((s) => [s.runId, s]));
        const runs = b.runs.filter((r) => r.blindness === "blind" && r.status === "completed" && has.has(r.id));
        const summary = { batchId: b.batchId, ...summarizeStrengths(runs, scores) };
        if (!quotes) return json(summary);
        const wanted = runs.filter((r) => !run_ids || run_ids.some((id) => r.id.startsWith(id.trim().toLowerCase())));
        return json({
          ...summary,
          quotes: wanted.flatMap((r) => {
            const s = strengthsOf(has.get(r.id));
            return s ? [{ runId: r.id, variant: r.variantId, chosen: has.get(r.id)!.score.target_chosen === true, stated: s.verified, notInFavour: s.notInFavour, notFoundInAnswer: s.unverified }] : [];
          }),
        });
      },
    }),

    betaZodTool({
      name: "score_trust",
      description: "Score the simulated with-and-without trust page test: for each finished plan, which of a fixed list of reviewer questions it answers with a link to the vendor's own site, and whether anything it states contradicts what the vendor publishes. Code checks every quote and link. It starts no runs and never changes a run. It calls the API and costs money (estimated about $0.07 a plan): say how many plans it will read and the budget, and get a clear yes in the operator's latest message first. Plans already read are skipped. Then use trust_test_results.",
      inputSchema: z.object({
        batch_ids: z.array(z.string()).min(1).describe("The test's batches, as full ids or unique prefixes."),
        budget_usd: z.number().positive().describe("Stop sending once these batches' reads, earlier calls included, have cost this much."),
      }),
      run: async ({ batch_ids, budget_usd }) => {
        const picked = await trustTestRuns(store, ctx.whatIfs ?? [], batch_ids);
        if ("error" in picked) return picked.error;
        const { whatIf } = picked;
        const out = await scoreTrustPlans(ctx, whatIf, picked.runs, budget_usd);
        return "error" in out ? out.error : json({ batches: picked.batches, ...out });
      },
    }),

    betaZodTool({
      name: "trust_test_results",
      description: "Results of the simulated with-and-without trust page test. Free. For each side: questions answered per plan, how many plans received the draft, plans with a wrong claim and the quotes; then by buyer situation and by question, an exact p-value, and a verdict from a rule fixed before any run. Needs score_trust first. Always say the test is simulated and that nothing is published. Report the verdict as given, also when nothing changed.",
      inputSchema: z.object({ batch_ids: z.array(z.string()).min(1).describe("Every batch of the test, as full ids or unique prefixes. Never leave one out because of its result.") }),
      run: async ({ batch_ids }) => {
        const picked = await trustTestRuns(store, ctx.whatIfs ?? [], batch_ids);
        if ("error" in picked) return picked.error;
        const { whatIf } = picked;
        return json({ whatIf: whatIf.id, vendor: whatIf.vendorId, batches: picked.batches, ...trustTestResults(picked.runs, await store.listScores(picked.runs.map((r) => r.id)), whatIf) });
      },
    }),

    betaZodTool({
      name: "score_rollout_trust",
      description: "Score ordinary rollout (stage 3) plans on the same reviewer questions as the simulated trust page test, to get the count before (or after) a vendor publishes. Takes every full run of one brief queued before a date, never a chosen list. It starts no runs and never changes a run. It calls the API and costs money (about $0.09 a plan): say how many plans it will read (rollout_trust_results shows this for free) and the budget, and get a clear yes in the operator's latest message first. Plans already read are skipped. Then use rollout_trust_results.",
      inputSchema: RolloutPlans.extend({ budget_usd: z.number().positive().describe("Stop sending once reading these plans, earlier calls included, has cost this much.") }),
      run: async ({ budget_usd, ...which }) => {
        const picked = await rolloutPlans(store, ctx.whatIfs ?? [], which);
        if ("error" in picked) return picked.error;
        const out = await scoreTrustPlans(ctx, picked.whatIf, picked.runs, budget_usd);
        return "error" in out ? out.error : json({ ...picked.scope, ...out });
      },
    }),

    betaZodTool({
      name: "rollout_trust_results",
      description: "Free. How many reviewer questions ordinary rollout plans answer with a link to the vendor's own site, and with or without a link: overall, by buyer situation and by question, plus any wrong claims. Also shows which batches, statuses, lanes and models the plans come from, so use it before score_rollout_trust to see how many plans there are. These plans are not simulated. Never compare them with the simulated test's numbers: that test opened pages with a different reader.",
      inputSchema: RolloutPlans,
      run: async (which) => {
        const picked = await rolloutPlans(store, ctx.whatIfs ?? [], which);
        if ("error" in picked) return picked.error;
        return json({ ...picked.scope, ...rolloutTrustCounts(picked.runs, await store.listScores(picked.runs.map((r) => r.id)), picked.whatIf) });
      },
    }),

    betaZodTool({
      name: "stage1_summary",
      description: "Stage 1 headline: how often the vendor was named, shortlisted and chosen; what won instead; drop reasons. Broken down by lane, model and variant. Only blind, completed, scored runs count.",
      inputSchema: z.object({ vendor_id: z.string() }),
      run: async ({ vendor_id }) => {
        const runs = await store.listRuns({ vendorId: vendor_id, stage: 1 });
        const vendor = await store.getVendor(vendor_id);
        return json(summarizeStage1(runs, await store.listScores(runs.map((r) => r.id)), vendor ?? undefined));
      },
    }),

    betaZodTool({
      name: "cost_report",
      description: "Cost per run at list prices: total, mean, min and max, for prospecting and full runs separately, by stage, and by lane | model | variant. Scoring cost is shown on its own line, and so is what the console chat itself has cost (all vendors together). Leave vendor_id out for all vendors.",
      inputSchema: z.object({ vendor_id: z.string().optional() }),
      run: async ({ vendor_id }) => {
        const vendorIds = vendor_id ? [vendor_id] : (await store.listVendors()).map((v) => v.id);
        const runs = (await Promise.all(vendorIds.map((id) => store.listRuns({ vendorId: id })))).flat();
        return json({ ...summarizeCosts(runs, await store.listScores(runs.map((r) => r.id))), consoleChat: summarizeConsoleCosts(await store.listConsoleTurns()) });
      },
    }),

    betaZodTool({
      name: "list_runs",
      description: "List a vendor's runs, newest first: id, batch id, stage, variant, purpose, status, model, cost and when queued. Use it to find a run id. With batch_id (the full id or its first characters, such as ffe31663), only that batch's runs; raise limit to see them all.",
      inputSchema: z.object({
        vendor_id: z.string(),
        stage: z.number().int().optional(),
        batch_id: z.string().optional().describe("Full batch id or a unique prefix of it."),
        limit: z.number().int().optional().describe("Default 20."),
      }),
      run: async ({ vendor_id, stage, batch_id, limit }) => {
        let runs = await store.listRuns({ vendorId: vendor_id, stage });
        let header: Record<string, unknown> = {};
        if (batch_id) {
          const b = runsInBatch(runs, batch_id);
          if ("error" in b) return b.error;
          runs = b.runs;
          header = { batchId: b.batchId, runsInBatch: runs.length };
        }
        runs = runs.sort((a, b) => b.queuedAt.localeCompare(a.queuedAt));
        const shown = runs.slice(0, limit ?? 20).map((r) => ({ id: r.id, batchId: r.batchId ?? null, stage: r.stage, variant: r.variantId, purpose: r.purpose ?? "unlabeled", status: r.status, model: r.servedModel ?? r.lane.model, costUsd: r.cost?.usd ?? null, queuedAt: r.queuedAt }));
        return json(batch_id ? { ...header, shown: shown.length, runs: shown } : shown);
      },
    }),

    betaZodTool({
      name: "batch_page_reads",
      description:
        "Which pages the runs of one batch fetched, tallied by site, read from the transcripts (no model, no cost). For each site: how many runs read a page there, how many tried (read or failed), pages read and failed, the URLs with read counts and how many runs read each, and why fetches failed (failedBy). url_not_in_prior_context means the AI provider's fetch tool refused an address the agent had not yet seen, so it is not evidence that the page is unreadable. With domain (for example algolia.com, subdomains included), counts only that domain and lists each run that fetched there with its URLs. Use this for any question about what a batch read or which runs fetched a given site.",
      inputSchema: z.object({
        batch_id: z.string().describe("Full batch id or a unique prefix of it, such as ffe31663."),
        domain: z.string().optional().describe("Only this domain and its subdomains, for example algolia.com."),
        vendor_id: z.string().optional().describe("Default: look in every vendor's runs."),
        top_urls: z.number().int().min(1).optional().describe("Without domain: most URLs to list per site. Default 10."),
      }),
      run: async ({ batch_id, domain, vendor_id, top_urls }) => {
        const b = runsInBatch(await runsFor(store, vendor_id), batch_id);
        if ("error" in b) return b.error;
        const status: Record<string, number> = {};
        for (const r of b.runs) status[r.status] = (status[r.status] ?? 0) + 1;
        return json({ batchId: b.batchId, runStatus: status, ...pageReadsByDomain(b.runs, { domain, topUrls: top_urls ?? 10 }) });
      },
    }),

    betaZodTool({
      name: "run_details",
      description:
        "Show how a run reached its answer: the exact prompt, what the agent did in order (its notes, searches, page reads and, on newer runs, a summary of its reasoning), every web search with the results it returned, every page fetched (and failures), sources cited in the answer, notes between tool calls and the full answer. Also give the operator the link /api/runs/<id>/details to read it in a browser.",
      inputSchema: z.object({ run_id: z.string(), max_chars: z.number().int().optional().describe("Cut the report to this length; default 20000.") }),
      run: async ({ run_id, max_chars }) => {
        const r = await store.getRun(run_id);
        if (!r) return `No run ${run_id}.`;
        const vendor = await store.getVendor(r.vendorId);
        const text = runDetailsText(runDetails(r), vendor ? runEvidence(r, vendor) : undefined);
        const limit = max_chars ?? 20000;
        return text.length > limit ? `${text.slice(0, limit)}\n\n[cut at ${limit} characters; the full report is at /api/runs/${run_id}/details]` : text;
      },
    }),

    betaZodTool({
      name: "get_run",
      description: "Read one run: its exact input, status, model, leak check, score and final answer (truncated).",
      inputSchema: z.object({ run_id: z.string(), max_chars: z.number().int().optional() }),
      run: async ({ run_id, max_chars }) => {
        const r = await store.getRun(run_id);
        if (!r) return `No run ${run_id}.`;
        const [score] = await store.listScores([r.id]);
        const limit = max_chars ?? 6000;
        return json({ ...r, transcript: `${r.transcript.length} entries (omitted)`, finalText: r.finalText?.slice(0, limit), score: score?.score });
      },
    }),
  ];
}
