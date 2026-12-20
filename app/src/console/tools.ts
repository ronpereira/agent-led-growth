import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { makeBrief } from "../engine/briefs.js";
import { chatOutcome } from "../engine/cases.js";
import { buildRunInput } from "../engine/inputs.js";
import { checkForLeaks } from "../engine/leakCheck.js";
import type { Runner } from "../engine/runner.js";
import { runEvidence } from "../engine/evidence.js";
import { runDetails, runDetailsText } from "../engine/runDetails.js";
import { RUBRIC_VERSION, scoreRun } from "../engine/scorer.js";
import { summarizeCosts, summarizeStage1 } from "../engine/summary.js";
import type { PromptVariant, Stage } from "../engine/types.js";
import type { Store } from "../store/store.js";

export interface ToolContext {
  store: Store;
  runner: Runner;
  casesDir: string;
}

const Competitor = z.object({
  name: z.string(),
  aliases: z.array(z.string()).describe("Domains, product names, misspellings."),
  tier: z.number().int().optional(),
  procurement: z.string().optional(),
});

/** Candidate sets live outside the case folders, so no lane that copies a case can ever see them. */
const candidateSetsDir = (casesDir: string) => process.env.CANDIDATE_SETS_DIR ?? path.join(casesDir, "..", "candidate-sets");

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const json = (v: unknown) => JSON.stringify(v, null, 2);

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
      }),
      run: async (input) => {
        const handle = await runner.startBatch(
          { vendorId: input.vendor_id, briefHash: input.brief_hash, purpose: input.purpose, repeats: input.repeats, variantIds: input.variant_ids },
          input.lane,
        );
        handle.done.catch(() => undefined);
        return json({ started: handle.runIds.length, lane: runner.resolveLane(input.lane), runIds: handle.runIds });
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
      description: "Score completed runs for a vendor and stage with the rubric, in a separate step from the runs. By default only unscored runs; with rescore, also runs scored with an older rubric version; with refresh_evidence, only recompute transcript evidence after a competitor list or alias change (free). Scoring calls the API and costs money (about $0.02 a run so far): say how many runs it will score first.",
      inputSchema: z.object({
        vendor_id: z.string(),
        stage: z.number().int(),
        rescore: z.boolean().optional().describe("Also re-score runs scored with an older rubric version."),
        refresh_evidence: z.boolean().optional().describe("Instead of scoring, recompute the transcript evidence (vendor and competitor presence) on every scored run with the vendor's current competitor list and aliases. Free: no API call, and the rubric judgments are kept."),
      }),
      run: async ({ vendor_id, stage, rescore, refresh_evidence }) => {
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
        let ok = 0;
        const errors: string[] = [];
        for (const r of runs.filter((r) => !scored.has(r.id))) {
          try {
            await store.saveScore(await scoreRun(r, vendor));
            ok++;
          } catch (e) {
            errors.push(`${r.id}: ${e instanceof Error ? e.message : String(e)}`);
          }
        }
        return json({ scored: ok, alreadyScored: scored.size, errors });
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
      description: "Cost per run at list prices: total, mean, min and max, for prospecting and full runs separately, by stage, and by lane | model | variant. Scoring cost is shown on its own line. Leave vendor_id out for all vendors.",
      inputSchema: z.object({ vendor_id: z.string().optional() }),
      run: async ({ vendor_id }) => {
        const vendorIds = vendor_id ? [vendor_id] : (await store.listVendors()).map((v) => v.id);
        const runs = (await Promise.all(vendorIds.map((id) => store.listRuns({ vendorId: id })))).flat();
        return json(summarizeCosts(runs, await store.listScores(runs.map((r) => r.id))));
      },
    }),

    betaZodTool({
      name: "list_runs",
      description: "List a vendor's runs, newest first: id, stage, variant, purpose, status, model, cost and when queued. Use it to find a run id.",
      inputSchema: z.object({ vendor_id: z.string(), stage: z.number().int().optional(), limit: z.number().int().optional() }),
      run: async ({ vendor_id, stage, limit }) => {
        const runs = (await store.listRuns({ vendorId: vendor_id, stage })).sort((a, b) => b.queuedAt.localeCompare(a.queuedAt));
        return json(runs.slice(0, limit ?? 20).map((r) => ({ id: r.id, stage: r.stage, variant: r.variantId, purpose: r.purpose ?? "unlabeled", status: r.status, model: r.servedModel ?? r.lane.model, costUsd: r.cost?.usd ?? null, queuedAt: r.queuedAt })));
      },
    }),

    betaZodTool({
      name: "run_details",
      description:
        "Show how a run reached its answer: the exact prompt, every web search with the results it returned, every page fetched (and failures), sources cited in the answer, notes between tool calls and the full answer. Also give the operator the link /api/runs/<id>/details to read it in a browser.",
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
