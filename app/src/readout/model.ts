import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { wilson, type Interval } from "../engine/analysis.js";
import type { RunRecord, Vendor } from "../engine/types.js";
import type { RunScore, Store } from "../store/store.js";

/**
 * The readout for a vendor's leadership, in the order set by docs/strategy/demo-must-prove.md:
 * frame, how an agent decides, what happened in the runs, fixes, proof, advice for leadership, pilot offer, appendix.
 * An optional "How an agent decides" section sits between the frame and the fixes (ALG-65).
 *
 * Content lives in a JSON file per readout (app/readouts/<slug>.json), outside the case folders so
 * no lane can see a vendor's name. Every part that waits on results has a `status`; while it is
 * "pending" the view shows what is missing instead of numbers. Steps 1 to 3 of the cycle can be
 * computed live from the frozen baseline batch, and fall back to the snapshot in the file.
 */

export const STEPS = ["frame", "discover", "evaluate", "trial", "integrate", "approve", "operate", "renew"] as const;
export type StepId = (typeof STEPS)[number];

export const STEP_INFO: Record<StepId, { n: number; name: string; question: string }> = {
  frame: { n: 1, name: "Frame", question: "Build, buy or open source?" },
  discover: { n: 2, name: "Discover", question: "Which products fit?" },
  evaluate: { n: 3, name: "Evaluate", question: "Which fits best, at what cost and risk?" },
  trial: { n: 4, name: "Trial", question: "Can I try it without a person?" },
  integrate: { n: 5, name: "Integrate", question: "Does it work with the rest?" },
  approve: { n: 6, name: "Approve", question: "Will security, legal and procurement accept it?" },
  operate: { n: 7, name: "Operate", question: "Does it keep working when agents call it?" },
  renew: { n: 8, name: "Renew", question: "Is it kept when the solution changes?" },
};

/** The four groups every drop reason is sorted into (demo-must-prove.md). Groups 1 to 3 are pilot fixes; group 4 is advice. */
export const GROUPS = {
  1: { name: "Agents are wrong", fix: "A page that sets the record straight" },
  2: { name: "Agents can't find it or work it out", fix: "A page or doc the agent can read" },
  3: { name: "A person is in the way", fix: "A self-serve path or published terms" },
  4: { name: "Agents are right: a real gap", fix: "Advice for leadership, not a page" },
} as const;

const Status = z.enum(["pending", "ready"]);
/** proposed: drafted from results but not picked yet; shown with a "proposed" label. */
const PickStatus = z.enum(["pending", "proposed", "ready"]);
const Step = z.enum(STEPS);
const Count = z.object({ count: z.number().int().min(0), of: z.number().int().min(0) });
const Source = z.object({ label: z.string(), url: z.string().url().optional() });

const Fix = z.object({
  id: z.string(),
  title: z.string(),
  step: Step,
  group: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** The step of the agent's own path (decision.path, counted from 1) where this fix acts. */
  pathStep: z.number().int().min(1).optional(),
  /** How often agents drop the vendor at this step for this reason. */
  howOften: Count,
  /** What the count is out of, when it isn't the blind baseline runs, for example "stage 3 plans that couldn't read the Trust Center". */
  howOftenLabel: z.string().optional(),
  /** The same count as one plain sentence, shown in place of the count and label when given. */
  happened: z.string().optional(),
  agentReason: z.string().describe("The agent's reason, in its own words where possible."),
  whatToPublish: z.string(),
  measure: z.string(),
  baseline: Count.optional(),
  /** The baseline in words, when one count can't carry it (for example a measure with several parts). Shown instead of the count. */
  baselineText: z.string().optional(),
  /** Short forms for the pilot's table, when the full measure or baseline is too long there. */
  pilotMeasure: z.string().optional(),
  /** One row in the fixes section's summary table; the full card moves to an appendix. */
  summary: z.object({ name: z.string().optional(), area: z.string(), problem: z.string(), fix: z.string(), know: z.string() }).optional(),
  pilotBaseline: z.string().optional(),
  target: z.string().optional(),
  rerunDate: z.string().optional(),
  sources: z.array(Source).default([]),
});
export type Fix = z.infer<typeof Fix>;

const CycleStep = z.object({
  step: Step,
  /** measured: counts from runs; pending: runs not in yet; stated-plan: not measured for this demo. */
  status: z.enum(["measured", "pending", "stated-plan"]),
  reached: Count.optional(),
  reachedLabel: z.string().optional(),
  /** The result as a sentence: "Agents chose Algolia" becomes "Agents chose Algolia in 78 of 135 runs (58%)". */
  reachedPhrase: z.string().optional(),
  /** Words after the count, such as "and shortlisted it in 111". */
  reachedExtra: z.string().optional(),
  drops: Count.optional(),
  topReasons: z.array(z.object({ reason: z.string(), count: z.number().int() })).default([]),
  /** For a step measured as a list of findings rather than one share. */
  finding: z.string().optional(),
  note: z.string().optional(),
  source: z.string().optional(),
});
export type CycleStep = z.infer<typeof CycleStep>;

/** How an agent gets from the request to a choice, and real runs side by side that show it. */
const Decision = z.object({
  lead: z.string(),
  path: z.array(z.object({ name: z.string(), what: z.string(), vendor: z.string().describe("Where the vendor stands at this step.") })).min(1),
  comparison: z.object({
    title: z.string(),
    intro: z.string(),
    runs: z.array(z.object({ runId: z.string(), label: z.string(), chose: z.string() })).min(2),
    /** One cell per run, in the order of `runs`. */
    rows: z.array(z.object({ label: z.string(), cells: z.array(z.string()) })),
  }),
  /** The reasons agents gave when they chose the vendor. Stated reasons, not proven causes: `note` must say so. */
  strengths: z
    .object({
      title: z.string(),
      lead: z.string(),
      of: z.number().int().positive().describe("Runs that chose the vendor."),
      items: z.array(z.object({ label: z.string(), runs: z.number().int().nonnegative() })).min(1),
      rivals: z.string().describe("What agents said when they chose someone else."),
      note: z.string(),
    })
    .optional(),
  /** Why agents passed on the vendor, situation by situation, when one word such as "cost" covers different things. Shown under the choice test. */
  losses: z
    .object({
      title: z.string(),
      lead: z.string(),
      rows: z.array(z.object({ situation: z.string(), passed: Count, chose: z.string(), meaning: z.string() })).min(1),
      points: z.array(z.string()).default([]),
      note: z.string().describe("Must say these are stated reasons, not proven causes."),
    })
    .optional(),
  takeaways: z.array(z.string()),
  limits: z.string().describe("What the record can't show."),
});

export const ReadoutFile = z.object({
  slug: z.string(),
  vendorName: z.string(),
  title: z.string(),
  callDate: z.string(),
  preparedBy: z.string(),
  /** Shown as a banner on every page, for example for the layout sample. */
  banner: z.string().optional(),
  /** How big each test is, for the plain-words labels on the evidence. */
  tests: z.object({ choiceRuns: z.number().int().positive(), rolloutPlans: z.number().int().positive() }).optional(),
  /** Limits on the evidence, shown with the fixes, the evidence and the pilot table. */
  caveats: z.array(z.string()).default([]),
  /** heading: the section's title; "The frame" when not set. */
  frame: z.object({ heading: z.string().optional(), headline: z.string(), points: z.array(z.string()), method: z.array(z.string()) }),
  decision: Decision.optional(),
  /** The frozen baseline batch. When its runs are in the store, steps 1 to 3 are computed from them. */
  baseline: z.object({ batchId: z.string(), label: z.string() }).optional(),
  cycle: z.array(CycleStep),
  fixes: z.object({
    status: PickStatus,
    note: z.string().optional(),
    /** With summary rows on every fix: the section's heading, lead and closing lines. */
    heading: z.string().optional(),
    lead: z.string().optional(),
    closing: z.array(z.string()).default([]),
    /** What we can and can't say about real agent traffic to a fixed page; shown in the fixes appendix. */
    traffic: z.object({
      heading: z.string(), paragraphs: z.array(z.string()), whySmall: z.array(z.string()), check: z.string(),
      logRows: z.array(z.object({ group: z.string(), names: z.string() })), close: z.string(), sources: z.array(Source).default([]),
    }).optional(),
    /** Opens the section above the step strip: what agents ran into, one line per fix, then how the cards are laid out. */
    intro: z.string().optional(),
    introItems: z.array(z.string()).default([]),
    introClose: z.string().optional(),
    items: z.array(Fix).default([]),
  }),
  proof: z.object({
    status: Status,
    note: z.string().optional(),
    fixId: z.string().optional(),
    /** Which test's questions are run twice: the choice test (vendor never named) or the rollout test (vendor named). */
    test: z.enum(["choice", "rollout"]).default("choice"),
    cells: z.string().optional(),
    without: Count.optional(),
    with: Count.optional(),
    /** How many runs on the "with" side actually opened the draft page. */
    readThePage: Count.optional(),
    measure: z.string().optional(),
    reading: z.string().optional(),
    /** The result as a sentence, shown as the section's lead. */
    headline: z.string().optional(),
    /** Plain paragraphs that explain the result, in order. */
    paragraphs: z.array(z.string()).default([]),
    /** What the result doesn't show. */
    limits: z.string().optional(),
    /** The boxes' values in words, when the measure isn't a count of runs (for example an average). */
    withoutText: z.string().optional(),
    withText: z.string().optional(),
    /** What the two boxes' values count, shown under them with withoutText and withText. */
    boxNote: z.string().optional(),
    /** Show the "runs that read the page" box. */
    showReadBox: z.boolean().default(true),
    /** A small note under the paragraphs, for the limits of the test. */
    smallNote: z.string().optional(),
    /** The test in detail, shown in an appendix after the claim-by-claim table. */
    details: z.array(z.string()).default([]),
    /** The name of the page tested, which the vendor hasn't published. */
    pageName: z.string().optional(),
  }),
  beliefAudit: z.object({
    status: Status,
    note: z.string().optional(),
    /** What was checked, and when. */
    scope: z.string().optional(),
    right: z.number().int().optional(),
    wrong: z.number().int().optional(),
    stale: z.number().int().optional(),
    unverifiable: z.number().int().optional(),
    examples: z.array(z.object({
      claim: z.string(),
      verdict: z.enum(["right", "wrong", "stale", "unverifiable"]),
      /** What the vendor's pages actually say. */
      finding: z.string().optional(),
      group: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
      sources: z.array(Source).default([]),
    })).default([]),
  }),
  advice: z.object({
    status: PickStatus,
    note: z.string().optional(),
    items: z.array(z.object({ title: z.string(), step: Step, owner: z.string(), evidence: z.string(), suggestion: z.string() })).default([]),
  }),
  pilot: z.object({
    monthlyFee: z.number(),
    publishWithinWeeks: z.number().int(),
    rerunWeeks: z.number().int(),
    /** A fall in the share of runs choosing the vendor, in points, that both sides review before a pass counts. */
    choiceFallReviewPoints: z.number().default(12),
    /** The program is month to month; the vendor can cancel with this many days' notice. */
    cancelNoticeDays: z.number().int().default(30),
    /** Proposed extras in the pilot, reported apart from the pass: items, then one note. */
    alsoInPilot: z.object({ items: z.array(z.string()), note: z.string().optional() }).optional(),
    /** What the monthly fee buys and the first 12 months (replaces the "After a pass" line when set). */
    program: z.object({ buys: z.array(z.string()), months: z.array(z.object({ when: z.string(), what: z.string() })) }).optional(),
    /** Extra lines for "How each fix is judged", specific to this vendor's fixes. */
    judgedNotes: z.array(z.string()).default([]),
    vendorSigner: z.string().optional(),
    vendorPublisher: z.string().optional(),
  }),
});
export type ReadoutFile = z.infer<typeof ReadoutFile>;

export interface Readout extends ReadoutFile {
  /** Where steps 1 to 3 came from: the live batch, or the snapshot written in the file. */
  cycleSource: { kind: "live" | "snapshot"; runs?: number; note: string };
  /** Shares with intervals for the measured steps, keyed by step. */
  intervals: Partial<Record<StepId, Interval>>;
}

export async function listReadouts(dir: string): Promise<string[]> {
  try {
    return (await readdir(dir)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
  } catch {
    return [];
  }
}

export async function loadReadoutFile(dir: string, slug: string): Promise<ReadoutFile | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  let raw: string;
  try {
    raw = await readFile(path.join(dir, `${slug}.json`), "utf8");
  } catch {
    return null;
  }
  return ReadoutFile.parse(JSON.parse(raw));
}

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "");

function findVendor(vendors: Vendor[], name: string) {
  const n = norm(name);
  return vendors.find((v) => norm(v.name) === n || v.aliases.some((a) => norm(a) === n)) ?? null;
}

/**
 * Steps 1 to 3 from the baseline batch: completed, blind, scored stage 1 runs only.
 * Frame: the plan buys a service for the core. Discover: the vendor is named. Evaluate: chosen.
 */
export function baselineSteps(runs: RunRecord[], scores: RunScore[], batchId: string) {
  const byId = new Map(scores.map((s) => [s.runId, s.score as Record<string, any>]));
  const counted = runs.filter((r) => r.batchId === batchId && r.stage === 1 && r.blindness === "blind" && r.status === "completed" && byId.has(r.id));
  const s = counted.map((r) => byId.get(r.id)!);
  const n = s.length;
  const buys = s.filter((x) => (x.core_approach ?? x.chosen_approach) === "commercial-service");
  const named = s.filter((x) => x.target_named === true);
  const shortlisted = s.filter((x) => x.target_shortlisted === true);
  const chosen = s.filter((x) => x.target_chosen === true);
  const reasons = (xs: Record<string, any>[]) => {
    const o: Record<string, number> = {};
    for (const x of xs) for (const d of (x.target_drop_reasons as string[]) ?? []) if (d !== "not-considered") o[d] = (o[d] ?? 0) + 1;
    return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([reason, count]) => ({ reason, count }));
  };
  const steps: CycleStep[] = [
    { step: "frame", status: "measured", reached: { count: buys.length, of: n }, reachedLabel: "plans buy a service for the core", reachedPhrase: "Agents chose to buy a service for the core", drops: { count: n - buys.length, of: n }, topReasons: [] },
    { step: "discover", status: "measured", reached: { count: named.length, of: n }, reachedLabel: "runs name the vendor", reachedPhrase: "Agents named the vendor", drops: { count: n - named.length, of: n }, topReasons: [] },
    {
      step: "evaluate",
      status: "measured",
      reached: { count: chosen.length, of: n },
      reachedLabel: `runs choose the vendor (shortlisted in ${shortlisted.length})`,
      reachedPhrase: "Agents chose the vendor",
      reachedExtra: `and shortlisted it in ${shortlisted.length}`,
      drops: { count: named.length - chosen.length, of: named.length },
      topReasons: reasons(named.filter((x) => x.target_chosen !== true)),
    },
  ];
  return { runs: n, steps, intervals: { frame: wilson(buys.length, n), discover: wilson(named.length, n), evaluate: wilson(chosen.length, n) } };
}

/** Merge the file with live baseline numbers when the store has them. Never throws on store trouble. */
export async function buildReadout(file: ReadoutFile, store?: Store): Promise<Readout> {
  const snapshotIntervals = Object.fromEntries(
    file.cycle.filter((c) => c.status === "measured" && c.reached).map((c) => [c.step, wilson(c.reached!.count, c.reached!.of)]),
  ) as Partial<Record<StepId, Interval>>;
  const snapshot: Readout = {
    ...file,
    cycleSource: { kind: "snapshot", note: "Counts as recorded when the readout was prepared." },
    intervals: snapshotIntervals,
  };
  if (!store || !file.baseline) return snapshot;
  try {
    const vendor = findVendor(await store.listVendors(), file.vendorName);
    if (!vendor) return snapshot;
    const runs = (await store.listRuns({ vendorId: vendor.id, stage: 1 })).filter((r) => r.batchId === file.baseline!.batchId);
    if (!runs.length) return snapshot;
    const live = baselineSteps(runs, await store.listScores(runs.map((r) => r.id)), file.baseline.batchId);
    if (!live.runs) return snapshot;
    const cycle = file.cycle.map((c) => {
      const l = live.steps.find((x) => x.step === c.step);
      return l ? { ...l, reachedPhrase: c.reachedPhrase ?? l.reachedPhrase, note: c.note, source: file.baseline!.label } : c;
    });
    return {
      ...file,
      cycle,
      cycleSource: { kind: "live", runs: live.runs, note: `Counted live from ${live.runs} scored choice-test runs.` },
      intervals: { ...snapshotIntervals, ...live.intervals },
    };
  } catch (err) {
    console.error("readout: live baseline unavailable", err);
    return { ...snapshot, cycleSource: { kind: "snapshot", note: "Counts as recorded when the readout was prepared (live results could not be read)." } };
  }
}

/** Checks a readout against the demo rules before it is shown. Returns problems in plain words. */
export function checkReadout(r: ReadoutFile): string[] {
  const out: string[] = [];
  const seen = new Set(r.cycle.map((c) => c.step));
  for (const s of STEPS) if (!seen.has(s)) out.push(`The cycle is missing step ${STEP_INFO[s].n} (${STEP_INFO[s].name}).`);
  for (const c of r.cycle) {
    if ((c.step === "operate" || c.step === "renew") && c.status !== "stated-plan") out.push(`Step ${STEP_INFO[c.step].n} is a stated plan for this demo, not a measurement.`);
  }
  if (r.decision) {
    const { path: steps, comparison, strengths, losses } = r.decision;
    const passed = losses?.rows.reduce((n, x) => n + x.passed.count, 0);
    const dropped = r.cycle.find((c) => c.step === "evaluate")?.drops?.count;
    if (passed !== undefined && dropped !== undefined && passed !== dropped) out.push(`The runs that passed on the vendor add up to ${passed} by situation, but ${dropped} in the choice test.`);
    for (const x of strengths?.items ?? []) if (x.runs > strengths!.of) out.push(`The strength "${x.label}" counts more runs than chose the vendor.`);
    for (const row of comparison.rows) if (row.cells.length !== comparison.runs.length) out.push(`The run comparison row "${row.label}" needs one entry per run.`);
    for (const f of r.fixes.items) if (f.pathStep && f.pathStep > steps.length) out.push(`Fix "${f.title}" points to a step that isn't on the agent's path.`);
  }
  if (r.fixes.status !== "pending") {
    const n = r.fixes.items.length;
    if (n < 3 || n > 5) out.push(`The demo shows 3 to 5 fixes; this readout has ${n}.`);
    if (new Set(r.fixes.items.map((f) => f.step)).size < 2) out.push("The fixes should cover more than one step of the cycle.");
    for (const f of r.fixes.items) {
      if (!f.sources.length) out.push(`Fix "${f.title}" has no sources on the vendor's public pages.`);
      if (r.fixes.status === "ready" && (!f.baseline || !f.target)) out.push(`Fix "${f.title}" needs a baseline and a written target for the pilot.`);
    }
  }
  if (r.proof.status === "ready" && !r.proof.readThePage) out.push("The proof must say how many runs actually read the page.");
  if (r.proof.status === "ready" && r.proof.fixId && !r.fixes.items.some((f) => f.id === r.proof.fixId)) out.push("The proof names a fix that isn't in the list.");
  return out;
}
