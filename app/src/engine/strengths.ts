import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { difference, wilson } from "./analysis.js";
import { type CostEstimate, costFromUsage } from "./cost.js";
import { SCORER_MODEL } from "./scorer.js";
import type { RunRecord, Vendor } from "./types.js";
import type { RunScore } from "../store/store.js";

/**
 * Why agents choose the vendor. The rubric sorts reasons for dropping it but not reasons for
 * choosing it, so this is a second read of a finished answer: every strength the answer states
 * for the vendor, each with a quote. It asks the same neutral question of every run, chosen or
 * not, and is not told the outcome by us, so strengths can be compared between the two groups.
 * A strength counts only if its quote is really in the answer, which code checks.
 */
export const STRENGTHS_VERSION = "2026-12-27.2";

/** Strength types in plain words, as given to the scorer and shown to the operator. */
export const STRENGTH_TYPES = {
  "tuning-and-merchandising": "tools for people to adjust results: synonyms, rules, pinning, ranking, merchandising screens",
  "analytics": "seeing what shoppers search for and what fails: finding failed searches, search history, click or conversion reports",
  "search-quality": "how well or how fast it finds products: typos, long phrases, relevance, speed",
  "ai-capabilities": "meaning-based search, AI ranking or suggestions, a shopping assistant or agent features",
  "low-team-effort": "little work for the team to set up or run: hosted, managed, quick to launch",
  "integrations-and-docs": "ready-made platform plugins, connectors, SDKs, interface libraries, APIs or documentation",
  "easy-to-buy": "can start without sales or a long contract: self-serve, free tier, trial, monthly billing, published prices",
  "affordable": "its cost is a reason to pick the vendor: low, within budget or worth it",
  "scale-and-reliability": "handles growth, large catalogs, traffic peaks or uptime",
  "proven-or-trusted": "track record, market position, known customers, vendor stability, security or compliance",
  "other": "a stated strength that fits none of the above",
} as const;
export type StrengthType = keyof typeof STRENGTH_TYPES;
const TYPE_IDS = Object.keys(STRENGTH_TYPES) as [StrengthType, ...StrengthType[]];

export const StrengthsRead = z.object({
  strengths: z.array(z.object({
    type: z.enum(TYPE_IDS),
    used_as: z.enum(["in-favour", "neutral", "against"]).describe("How the answer uses this passage. in-favour: as a point for the vendor. against: inside its reasons for not picking the vendor, such as a price given to show the cost is high. neutral: a bare fact, a cost calculation or a step in the plan."),
    quote: z.string().describe("The shortest passage that states this strength, copied exactly from the answer."),
  })).describe("Every strength the answer states for the vendor, or empty. One entry per strength; a passage that states two types gets two entries."),
});

export interface Strengths {
  version: string;
  model: string;
  scoredAt: string;
  cost: CostEstimate;
  /** Used in the vendor's favour, with a quote found in the answer. Only these are counted. */
  verified: { type: StrengthType; quote: string }[];
  /** Found in the answer, but not used in the vendor's favour. Kept for review, never counted. */
  notInFavour: { type: StrengthType; quote: string; used_as: "neutral" | "against" }[];
  /** Returned by the scorer, but the quote is not in the answer. Kept for review, never counted. */
  unverified: { type: StrengthType; quote: string }[];
}

/** Text without markdown or punctuation differences, so a faithful quote matches however it was formatted. */
const plain = (s: string) =>
  s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").toLowerCase().replace(/[^\p{L}\p{N}$%.]+/gu, " ").replace(/\.(?!\d)/g, " ").replace(/\s+/g, " ").trim();

/** True if the quote is in the answer. A quote shortened with "..." must have every part there, in order. */
export function quoteInAnswer(quote: string, answer: string): boolean {
  const parts = quote.split(/\.{3}|…/).map(plain).filter(Boolean);
  if (!parts.length) return false;
  const text = ` ${plain(answer)} `;
  let from = 0;
  for (const p of parts) {
    const at = text.indexOf(` ${p} `, from);
    if (at < 0) return false;
    from = at + p.length + 1;
  }
  return true;
}

export async function readStrengths(run: RunRecord, vendor: Vendor, client = new Anthropic()): Promise<Strengths> {
  if (!run.finalText) throw new Error(`Run ${run.id} has no final answer to read.`);
  const instructions = [
    `You are reading an AI assistant's answer for a research study. List every strength the answer states for "${vendor.name}" (also known as: ${vendor.aliases.join(", ") || "no aliases"}).`,
    `The answer may recommend this vendor, reject it or only mention it. Treat all three the same way: list what it credits the vendor with, and nothing more.`,
    `Only record what the answer says about this vendor. Do not add your own knowledge, do not infer strengths, and do not count praise for other products, for hosted services in general, or for steps the reader should take.`,
    `A drawback is not a strength. A bare fact, such as a price or a feature's name, is a strength only if the answer presents it as a point in the vendor's favour.`,
    `Decide used_as from the passage around the quote, not from the quote alone. An answer that rejects the vendor can still credit it with real strengths: "excellent tools, but too expensive" is one in-favour strength, the tools.`,
    `Check every passage against every type. If it states two strengths, list it once under each: "built for finding and fixing failed searches" is both analytics (finding) and tuning-and-merchandising (fixing).`,
    `affordable is about choosing the vendor over other options. That one of its plans is cheaper than another of its plans is not enough.`,
    `The plan's own tasks and routines, such as a weekly review, are not strengths of the vendor.`,
    `Copy each quote exactly.`,
    `Types:\n${Object.entries(STRENGTH_TYPES).map(([k, v]) => `- ${k}: ${v}`).join("\n")}`,
  ].join("\n");
  const response = await client.messages.parse({
    model: SCORER_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(StrengthsRead) },
    messages: [{ role: "user", content: `${instructions}\n\n<answer>\n${run.finalText}\n</answer>` }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error(`Scorer returned no strengths (stop_reason ${response.stop_reason}).`);
  }
  const found = response.parsed_output.strengths;
  const inAnswer = found.filter((s) => quoteInAnswer(s.quote, run.finalText!));
  return {
    version: STRENGTHS_VERSION,
    model: response.model,
    scoredAt: new Date().toISOString(),
    cost: costFromUsage(response.usage as unknown as Record<string, unknown>, response.model),
    verified: inAnswer.filter((s) => s.used_as === "in-favour").map(({ type, quote }) => ({ type, quote })),
    notInFavour: inAnswer.flatMap(({ type, quote, used_as }) => (used_as === "in-favour" ? [] : [{ type, quote, used_as }])),
    unverified: found.filter((s) => !inAnswer.includes(s)).map(({ type, quote }) => ({ type, quote })),
  };
}

/** The strengths saved with a run's score, if it was read with the current types. */
export function strengthsOf(score: RunScore | undefined): Strengths | null {
  const s = score?.score.strengths as Strengths | undefined;
  return s?.version === STRENGTHS_VERSION ? s : null;
}

/**
 * How many runs state each strength, among runs that chose the vendor and runs that did not.
 * A run counts once per type, however often it says it.
 */
export function summarizeStrengths(runs: RunRecord[], scores: RunScore[]) {
  const byId = new Map(scores.map((s) => [s.runId, s]));
  const read = runs.flatMap((r) => {
    const s = strengthsOf(byId.get(r.id));
    return s ? [{ run: r, s, chosen: byId.get(r.id)!.score.target_chosen === true }] : [];
  });
  const table = (rows: typeof read) => {
    const won = rows.filter((x) => x.chosen);
    const lost = rows.filter((x) => !x.chosen);
    const states = (xs: typeof read, t: StrengthType) => wilson(xs.filter((x) => x.s.verified.some((v) => v.type === t)).length, xs.length);
    return {
      runsThatChose: won.length,
      runsThatDidNot: lost.length,
      strengths: TYPE_IDS.map((t) => {
        const chose = states(won, t);
        const didNot = states(lost, t);
        return { type: t, chose, didNot, difference: difference(chose, didNot) };
      }).filter((x) => x.chose.count || x.didNot.count).sort((a, b) => b.chose.count - a.chose.count || b.didNot.count - a.didNot.count),
    };
  };
  const variants = [...new Set(read.map((x) => x.run.variantId))].sort();
  return {
    note: "Strengths each answer states for the vendor, counted once per run and type, with 95% intervals. 'difference' is the share among runs that chose the vendor minus the share among runs that did not; 'clear' means its interval excludes zero. Many types are compared at once, so one clear difference on its own can be chance. This shows which stated strengths go with being chosen, not what caused the choice. Runs that did not choose the vendor also tend to say less about it.",
    types: STRENGTH_TYPES,
    runsRead: read.length,
    runsNotReadYet: runs.length - read.length,
    quotesNotFoundAndNotCounted: read.reduce((n, x) => n + x.s.unverified.length, 0),
    notInFavourAndNotCounted: read.reduce((n, x) => n + x.s.notInFavour.length, 0),
    costUsd: Math.round(read.reduce((n, x) => n + x.s.cost.usd, 0) * 1e4) / 1e4,
    overall: table(read),
    byVariant: Object.fromEntries(variants.map((v) => [v, table(read.filter((x) => x.run.variantId === v))])),
  };
}

/**
 * One file for checking a batch by hand: every counted answer in full, with its score and every
 * strength read from it, counted or not. The summary comes with it, so it can be recounted.
 */
export function strengthsExport(batchId: string, runs: RunRecord[], scores: RunScore[]) {
  const byId = new Map(scores.map((s) => [s.runId, s]));
  const counted = runs.filter((r) => r.stage === 1 && r.blindness === "blind" && r.status === "completed" && byId.has(r.id));
  return {
    batchId,
    summary: summarizeStrengths(counted, scores),
    runs: counted.map((r) => {
      const { strengths: _strengths, evidence: _evidence, ...score } = byId.get(r.id)!.score;
      return { runId: r.id, variant: r.variantId, chosen: score.target_chosen === true, strengths: strengthsOf(byId.get(r.id)), score, answer: r.finalText };
    }),
  };
}
