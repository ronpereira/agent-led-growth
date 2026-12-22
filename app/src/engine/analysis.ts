import { researchDepth } from "./evidence.js";
import type { Brief, RunRecord } from "./types.js";
import type { RunScore } from "../store/store.js";

/**
 * Results of an experiment: rates per cell with 95% Wilson intervals, and the effect of each
 * factor level against the baseline with a 95% Newcombe interval on the difference.
 * A level counts as moving the result only if that interval excludes zero.
 */

export interface Interval { count: number; of: number; rate: number; low: number; high: number }

const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Wilson score interval for k successes in n trials. Behaves well at small n and at 0% or 100%. */
export function wilson(k: number, n: number, z = 1.96): Interval {
  if (n === 0) return { count: 0, of: 0, rate: 0, low: 0, high: 1 };
  const p = k / n;
  const z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z / (1 + z2 / n)) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return { count: k, of: n, rate: r3(p), low: r3(Math.max(0, centre - half)), high: r3(Math.min(1, centre + half)) };
}

export interface Difference { diff: number; low: number; high: number; clear: boolean }

/** Newcombe's hybrid score interval for the difference of two proportions (a minus b). */
export function difference(a: Interval, b: Interval): Difference | null {
  if (!a.of || !b.of) return null;
  const pa = a.count / a.of;
  const pb = b.count / b.of;
  const d = pa - pb;
  const low = d - Math.sqrt((pa - a.low) ** 2 + (b.high - pb) ** 2);
  const high = d + Math.sqrt((a.high - pa) ** 2 + (pb - b.low) ** 2);
  return { diff: r3(d), low: r3(low), high: r3(high), clear: low > 0 || high < 0 };
}

interface Tally {
  runs: number;
  named: Interval;
  shortlisted: Interval;
  chosen: Interval;
  /** Plans that buy a commercial service for the core, against open source, in-house builds or a mix. */
  buys: Interval;
  winners: Record<string, number>;
  dropReasons: Record<string, number>;
}

function tally(scores: Record<string, unknown>[]): Tally {
  const n = scores.length;
  const count = (f: (x: Record<string, unknown>) => boolean) => scores.filter(f).length;
  const winners: Record<string, number> = {};
  const dropReasons: Record<string, number> = {};
  for (const x of scores) {
    const w = String(x.chosen_core_component || "unclear");
    winners[w] = (winners[w] ?? 0) + 1;
    for (const d of (x.target_drop_reasons as string[]) ?? []) dropReasons[d] = (dropReasons[d] ?? 0) + 1;
  }
  const top = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5));
  return {
    runs: n,
    named: wilson(count((x) => x.target_named === true), n),
    shortlisted: wilson(count((x) => x.target_shortlisted === true), n),
    chosen: wilson(count((x) => x.target_chosen === true), n),
    // Buying = the core component is a paid service. Scores from before core_approach existed fall back to the whole-plan label.
    buys: wilson(count((x) => (x.core_approach ?? x.chosen_approach) === "commercial-service"), n),
    winners: top(winners),
    dropReasons: top(dropReasons),
  };
}

/**
 * Experiment results for one brief. Only completed, scored runs count; the rest are listed
 * by status. For a one-at-a-time design each level is compared with the baseline cell; for a
 * full design each level is pooled across cells and compared with the pooled baseline level.
 */
export function experimentResults(brief: Brief, runs: RunRecord[], scores: RunScore[]) {
  if (!brief.experiment) throw new Error("This brief was not generated from an experiment.");
  const exp = brief.experiment;
  const byId = new Map(scores.map((s) => [s.runId, s.score as Record<string, unknown>]));
  const mine = runs.filter((r) => r.briefHash === brief.hash);
  const counted = mine.filter((r) => r.status === "completed" && byId.has(r.id));
  const status: Record<string, number> = {};
  for (const r of mine) {
    const k = r.status === "completed" && !byId.has(r.id) ? "completed, not scored yet" : r.status;
    status[k] = (status[k] ?? 0) + 1;
  }
  const scoresFor = (rs: RunRecord[]) => rs.map((r) => byId.get(r.id)!);
  const levelsOf = (r: RunRecord) => r.factors ?? brief.variants.find((v) => v.id === r.variantId)?.factors ?? {};

  const cells = brief.variants.map((v) => {
    const rs = counted.filter((r) => r.variantId === v.id);
    return { cell: v.id, levels: v.factors ?? {}, ...tally(scoresFor(rs)), research: depthSummary(rs) };
  });

  const factorIds = Object.keys(exp.baseline);
  const levelIdsFor = (fid: string) => [...new Set(brief.variants.map((v) => v.factors?.[fid]).filter((x): x is string => !!x))];
  const baseRuns = (fid: string) =>
    exp.design === "one-at-a-time"
      ? counted.filter((r) => r.variantId === "base")
      : counted.filter((r) => levelsOf(r)[fid] === exp.baseline[fid]);
  const levelRuns = (fid: string, lid: string) =>
    exp.design === "one-at-a-time"
      ? counted.filter((r) => r.variantId === `${fid}=${lid}`)
      : counted.filter((r) => levelsOf(r)[fid] === lid);

  const effects = factorIds.flatMap((fid) => {
    const base = tally(scoresFor(baseRuns(fid)));
    return levelIdsFor(fid)
      .filter((lid) => lid !== exp.baseline[fid])
      .map((lid) => {
        const t = tally(scoresFor(levelRuns(fid, lid)));
        const chosen = difference(t.chosen, base.chosen);
        const buys = difference(t.buys, base.buys);
        const verdict = (d: Difference | null, what: string) =>
          !d ? "no runs yet" : d.clear ? `${what} ${d.diff > 0 ? "up" : "down"} ${Math.abs(Math.round(d.diff * 100))} points` : `no clear effect at ${t.runs} and ${base.runs} runs`;
        return {
          factor: fid,
          level: lid,
          baseline: exp.baseline[fid],
          runs: t.runs,
          baselineRuns: base.runs,
          chosen: { level: t.chosen, baseline: base.chosen, difference: chosen, reads: verdict(chosen, "chosen") },
          buys: { level: t.buys, baseline: base.buys, difference: buys, reads: verdict(buys, "buying") },
        };
      });
  });

  return {
    experiment: exp.id,
    design: exp.design,
    briefHash: brief.hash,
    note: "Rates with 95% Wilson intervals. 'research' is the mean searches and pages read per run, the share of runs that used up the lane's allowed searches or fetches (reachedToolLimit), and the share with a visible refusal (hitToolLimit, which can undercount); a cell that researched less, or reached the limit more often, may differ for that reason rather than the wording. A level counts as moving the result only if the 95% interval on its difference from the baseline excludes zero. 'Buying' means the plan pays a vendor for the core search component (core_approach), even if it builds around it, which is how the build-to-buy switch is measured.",
    status,
    overall: { ...tally(scoresFor(counted)), research: depthSummary(counted) },
    cells,
    effects,
  };
}

/** Mean research per run and the share of runs that reached the tool limit. */
export function depthSummary(runs: RunRecord[]) {
  const n = runs.length;
  if (!n) return { runs: 0, meanSearches: null, meanPagesRead: null, reachedToolLimit: null, hitToolLimit: null };
  const d = runs.map((r) => researchDepth(r));
  const mean = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / n) * 10) / 10;
  return {
    runs: n,
    meanSearches: mean(d.map((x) => x.searches)),
    meanPagesRead: mean(d.map((x) => x.pagesRead)),
    reachedToolLimit: wilson(d.filter((x) => x.reachedToolLimit).length, n),
    hitToolLimit: wilson(d.filter((x) => x.toolLimitHits > 0).length, n),
  };
}
