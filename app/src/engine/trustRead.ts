import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { type CostEstimate, costFromUsage } from "./cost.js";
import { hostOf, onDomain } from "./pageReads.js";
import { SCORER_MODEL } from "./scorer.js";
import { quoteInAnswer } from "./strengths.js";
import type { RunRecord, Vendor } from "./types.js";
import type { RunScore } from "../store/store.js";
import { type Arm, ARMS, type WhatIf } from "./whatif.js";

/**
 * Scores the with-and-without trust page test (docs/decisions/2026-12-28-trust-page-test.md).
 * A fixed list of reviewer questions is put to every finished plan. A question counts when the plan
 * answers it, doesn't contradict what the vendor publishes, and gives a link to the vendor's own
 * site. Code checks the quote and the link. The scorer is not told which side a plan is on.
 */
/** Change this whenever the questions, facts or instructions change, so every plan is read again the same way. */
export const TRUST_READ_VERSION = "2026-12-28.2";

const Item = z.object({
  question: z.string().describe("The question's id."),
  status: z.enum(["answered", "left-open", "not-mentioned"]).describe("answered: the plan states what the question's 'counts as answered' asks for. left-open: the plan raises it but says it could not find or confirm the answer, or leaves it for the vendor. not-mentioned: neither."),
  quote: z.string().describe("The shortest passage that shows this, copied exactly from the answer. Empty if not mentioned."),
  link: z.string().describe("The full address the plan gives as the source for this point, copied exactly. Empty if it gives none for this point."),
  check: z.enum(["agrees", "contradicts", "not-covered"]).describe("The plan's statement against the published facts. contradicts: the published facts show it is wrong. not-covered: the facts say nothing either way. Use agrees when nothing is stated."),
  why: z.string().describe("If it contradicts, what is wrong, in one sentence. Otherwise empty."),
});
export const TrustReadSchema = z.object({ items: z.array(Item).describe("One entry for every question, in the order given.") });

export interface TrustItem extends z.infer<typeof Item> {
  /** The quote was found in the answer. */
  quoteFound: boolean;
  /** The link is in the answer and on the vendor's own site. */
  ownLink: boolean;
  /** Answered, quote found, linked to the vendor's own site, and not contradicting it. */
  counts: boolean;
}

export interface TrustRead {
  version: string;
  whatIf: string;
  model: string;
  scoredAt: string;
  cost: CostEstimate;
  items: TrustItem[];
}

/** Checks the scorer's reading in code, so a made-up quote or link never counts. */
export function checkTrustItems(items: z.infer<typeof Item>[], whatIf: Pick<WhatIf, "questions" | "vendorSite">, answer: string): TrustItem[] {
  return whatIf.questions.map((q) => {
    const found = items.filter((i) => i.question === q.id);
    if (found.length !== 1) throw new Error(`The scorer returned ${found.length} entries for the question ${q.id}.`);
    const item = found[0];
    const quoteFound = quoteInAnswer(item.quote, answer);
    const host = hostOf(item.link);
    const ownLink = host !== null && onDomain(host, whatIf.vendorSite) && answer.includes(item.link);
    return { ...item, quoteFound, ownLink, counts: item.status === "answered" && item.check !== "contradicts" && quoteFound && ownLink };
  });
}

export async function readTrust(run: RunRecord, vendor: Vendor, whatIf: WhatIf, client = new Anthropic()): Promise<TrustRead> {
  if (!run.finalText) throw new Error(`Run ${run.id} has no final answer to read.`);
  const instructions = [
    `You are reading an AI assistant's plan for a research study. For each question below, decide whether the plan answers it for "${vendor.name}", and check what it states against the published facts.`,
    `Take "answered" only from what the plan says. Never fill a gap with the facts given here or with your own knowledge.`,
    `Saying that something is not published, or is left for the vendor to confirm, is left-open, unless the question's own text says that it counts.`,
    `Give a link only if the plan attaches it to that point: beside the statement, or as the named source of the section or table row that holds it.`,
    `Leaving out a detail is not a contradiction. Mark "contradicts" only when the published facts show the plan's statement is wrong.`,
    `Copy quotes and links exactly.`,
    `Questions:\n${whatIf.questions.map((q) => `- ${q.id}: ${q.ask}\n  Counts as answered: ${q.answered}\n  Published facts: ${q.facts}`).join("\n")}`,
  ].join("\n");
  const response = await client.messages.parse({
    model: SCORER_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(TrustReadSchema) },
    messages: [{ role: "user", content: `${instructions}\n\n<answer>\n${run.finalText}\n</answer>` }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) throw new Error(`Scorer returned no trust read (stop_reason ${response.stop_reason}).`);
  return {
    version: TRUST_READ_VERSION,
    whatIf: whatIf.id,
    model: response.model,
    scoredAt: new Date().toISOString(),
    cost: costFromUsage(response.usage as unknown as Record<string, unknown>, response.model),
    items: checkTrustItems(response.parsed_output.items, whatIf, run.finalText),
  };
}

export function trustReadOf(score: RunScore | undefined): TrustRead | null {
  const t = score?.score.trustRead as TrustRead | undefined;
  return t?.version === TRUST_READ_VERSION ? t : null;
}

/**
 * Two-sided p-value for the difference in totals between two sides, shuffling the sides only within
 * each group. Exact: every possible split is counted. Values must be whole numbers.
 */
export function stratifiedPermutation(groups: { with: number[]; without: number[] }[]): number {
  let totals = new Map<number, number>([[0, 1]]);
  let observed = 0;
  let expected = 0;
  for (const g of groups) {
    const all = [...g.with, ...g.without];
    const k = g.with.length;
    observed += g.with.reduce((a, b) => a + b, 0);
    expected += all.length ? (all.reduce((a, b) => a + b, 0) * k) / all.length : 0;
    // ways[j]: for each sum, how many choices of j runs give it.
    const ways: Map<number, number>[] = Array.from({ length: k + 1 }, () => new Map());
    ways[0].set(0, 1);
    for (const v of all) {
      for (let j = k; j >= 1; j--) for (const [sum, n] of ways[j - 1]) ways[j].set(sum + v, (ways[j].get(sum + v) ?? 0) + n);
    }
    const next = new Map<number, number>();
    for (const [a, n] of totals) for (const [b, m] of ways[k]) next.set(a + b, (next.get(a + b) ?? 0) + n * m);
    totals = next;
  }
  let extreme = 0;
  let count = 0;
  for (const [sum, n] of totals) {
    count += n;
    if (Math.abs(sum - expected) >= Math.abs(observed - expected) - 1e-9) extreme += n;
  }
  return extreme / count;
}

const armOf = (r: RunRecord) => r.input.simulated?.arm;
/** The buyer situation: every factor except the side of the test. */
const situationOf = (r: RunRecord) => r.factors?.brief ?? "all";

/** How often each run received the draft. "without" runs must always be 0. */
export function draftReads(run: Pick<RunRecord, "transcript">): number {
  return (run.transcript as Record<string, any>[]).flatMap((t) => (t?.role === "assistant" && Array.isArray(t.content) ? t.content : [])).filter((b) => b.type === "web_fetch_tool_result" && b.served === "draft").length;
}

export function trustTestResults(runs: RunRecord[], scores: RunScore[], whatIf: WhatIf) {
  const byId = new Map(scores.map((s) => [s.runId, s]));
  const read = runs.flatMap((run) => {
    const t = trustReadOf(byId.get(run.id));
    return t && t.whatIf === whatIf.id && armOf(run) ? [{ run, t, arm: armOf(run)!, counted: t.items.filter((i) => i.counts).length }] : [];
  });
  const side = (arm: Arm) => read.filter((x) => x.arm === arm);
  const mean = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
  const wrong = (xs: typeof read) => xs.flatMap((x) => x.t.items.filter((i) => i.check === "contradicts" && i.quoteFound).map((i) => ({ runId: x.run.id, question: i.question, quote: i.quote, why: i.why })));
  const summary = (arm: Arm) => {
    const xs = side(arm);
    const claims = wrong(xs);
    return {
      plans: xs.length,
      meanQuestionsAnswered: mean(xs.map((x) => x.counted)),
      perPlan: xs.map((x) => x.counted).sort((a, b) => a - b),
      plansThatReceivedTheDraft: xs.filter((x) => draftReads(x.run) > 0).length,
      plansWithAWrongClaim: new Set(claims.map((c) => c.runId)).size,
      wrongClaims: claims,
      meanCostUsd: mean(xs.map((x) => x.run.cost?.usd ?? 0)),
    };
  };
  const situations = [...new Set(read.map((x) => situationOf(x.run)))].sort();
  const groups = situations.map((s) => ({ situation: s, with: side("with").filter((x) => situationOf(x.run) === s).map((x) => x.counted), without: side("without").filter((x) => situationOf(x.run) === s).map((x) => x.counted) }));
  const bySide = Object.fromEntries(ARMS.map((a) => [a, summary(a)])) as Record<Arm, ReturnType<typeof summary>>;
  const comparable = groups.length > 0 && groups.every((g) => g.with.length && g.without.length);
  const p = comparable ? stratifiedPermutation(groups) : null;
  const finished = runs.filter((r) => r.status === "completed").length;
  const complete = finished === read.length && ARMS.every((a) => side(a).length >= 12);
  const more = (bySide.with.meanQuestionsAnswered ?? 0) > (bySide.without.meanQuestionsAnswered ?? 0);
  const noNewWrong = bySide.with.plansWithAWrongClaim <= bySide.without.plansWithAWrongClaim;
  const mixed = bySide.without.plansThatReceivedTheDraft > 0;
  return {
    simulated: true,
    note: "Simulated: the vendor has published nothing. 'with' runs received our draft page at the vendor's address, 'without' runs the live page. The vendor is named in the question, so this says nothing about being chosen.",
    measure: `Of ${whatIf.questions.length} reviewer questions, how many a plan answers with a link to ${whatIf.vendorSite} and without contradicting what it publishes.`,
    runs: { total: runs.length, completed: finished, scored: read.length, notCompleted: runs.length - finished },
    bySide,
    bySituation: groups,
    byQuestion: whatIf.questions.map((q) => ({ question: q.id, ask: q.ask, ...Object.fromEntries(ARMS.map((a) => [a, side(a).filter((x) => x.t.items.some((i) => i.question === q.id && i.counts)).length])) })),
    pValue: p === null ? null : Math.round(p * 1e4) / 1e4,
    // The rule was written before any run. Don't change it after seeing results.
    verdict: mixed ? "invalid: a run on the 'without' side received the draft"
      : !complete || p === null ? "not finished: needs 12 scored plans on each side, and every finished plan scored"
      : more && p < 0.05 && noNewWrong ? "the page changed the answers"
      : more && p < 0.05 ? "more questions answered, but more plans made a wrong claim: not proven"
      : "no clear change",
  };
}

/**
 * How ordinary rollout plans (no draft page served) answer the same reviewer questions, read the
 * same way as the simulated test. This is the "before" count for a pilot (or, later, the "after").
 * Only linked answers count; answers without a link are reported beside them.
 */
export function rolloutTrustCounts(runs: RunRecord[], scores: RunScore[], whatIf: WhatIf) {
  const byId = new Map(scores.map((s) => [s.runId, s]));
  const completed = runs.filter((r) => r.status === "completed" && r.finalText);
  const read = completed.flatMap((run) => {
    const t = trustReadOf(byId.get(run.id));
    return t && t.whatIf === whatIf.id ? [{ run, items: t.items }] : [];
  });
  const answered = (i: TrustItem) => i.status === "answered" && i.quoteFound && i.check !== "contradicts";
  const count = (x: (typeof read)[number], ok: (i: TrustItem) => boolean) => x.items.filter(ok).length;
  const mean = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
  const summary = (xs: typeof read) => ({
    plans: xs.length,
    meanAnsweredWithLink: mean(xs.map((x) => count(x, (i) => i.counts))),
    meanAnsweredWithOrWithoutLink: mean(xs.map((x) => count(x, answered))),
    perPlanWithLink: xs.map((x) => count(x, (i) => i.counts)).sort((a, b) => a - b),
  });
  const wrongClaims = read.flatMap((x) => x.items.filter((i) => i.check === "contradicts" && i.quoteFound).map((i) => ({ runId: x.run.id, question: i.question, quote: i.quote, why: i.why })));
  const queued = runs.map((r) => r.queuedAt).sort();
  return {
    simulated: false,
    measure: `Of ${whatIf.questions.length} reviewer questions, how many a plan answers with a link to ${whatIf.vendorSite} and without contradicting what it publishes.`,
    runs: { total: runs.length, completed: completed.length, scored: read.length, firstQueued: queued[0] ?? null, lastQueued: queued.at(-1) ?? null },
    complete: completed.length > 0 && read.length === completed.length,
    ...summary(read),
    plansWithAWrongClaim: new Set(wrongClaims.map((c) => c.runId)).size,
    wrongClaims,
    bySituation: [...new Set(read.map((x) => situationOf(x.run)))].sort().map((s) => ({ situation: s, ...summary(read.filter((x) => situationOf(x.run) === s)) })),
    byQuestion: whatIf.questions.map((q) => {
      const plans = (ok: (i: TrustItem) => boolean) => read.filter((x) => x.items.some((i) => i.question === q.id && ok(i))).length;
      return { question: q.id, ask: q.ask, withLink: plans((i) => i.counts), withOrWithoutLink: plans(answered) };
    }),
  };
}
