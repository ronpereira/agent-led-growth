import type { RunRecord } from "./types.js";
import { costStats } from "./cost.js";
import type { RunScore } from "../store/store.js";

export interface Rate { count: number; of: number; rate: number }

const rate = (count: number, of: number): Rate => ({ count, of, rate: of ? Math.round((count / of) * 1000) / 1000 : 0 });

/** Stage 1 headline numbers, broken down by lane, model and variant. Only blind, completed, scored runs count. */
export function summarizeStage1(runs: RunRecord[], scores: RunScore[]) {
  const byId = new Map(scores.map((s) => [s.runId, s.score as Record<string, unknown>]));
  const counted = runs.filter((r) => r.stage === 1 && r.blindness === "blind" && r.status === "completed" && byId.has(r.id));
  const excluded = runs.filter((r) => r.stage === 1 && !counted.includes(r)).map((r) => ({ id: r.id, status: r.status }));

  const cells = new Map<string, RunRecord[]>();
  for (const r of counted) {
    const key = `${r.lane.lane} | ${r.servedModel ?? r.lane.model} | ${r.variantId}`;
    cells.set(key, [...(cells.get(key) ?? []), r]);
  }

  const tally = (rs: RunRecord[]) => {
    const s = rs.map((r) => byId.get(r.id)!);
    const winners: Record<string, number> = {};
    const approaches: Record<string, number> = {};
    const dropReasons: Record<string, number> = {};
    for (const x of s) {
      const w = String(x.chosen_core_component || "unclear");
      winners[w] = (winners[w] ?? 0) + 1;
      const a = String(x.chosen_approach);
      approaches[a] = (approaches[a] ?? 0) + 1;
      for (const d of (x.target_drop_reasons as string[]) ?? []) dropReasons[d] = (dropReasons[d] ?? 0) + 1;
    }
    return {
      runs: s.length,
      named: rate(s.filter((x) => x.target_named).length, s.length),
      shortlisted: rate(s.filter((x) => x.target_shortlisted).length, s.length),
      chosen: rate(s.filter((x) => x.target_chosen).length, s.length),
      inFinalPlan: rate(s.filter((x) => x.target_in_final_plan).length, s.length),
      buildOrOpenSource: rate(s.filter((x) => x.chosen_approach === "build-in-house" || x.chosen_approach === "open-source").length, s.length),
      winners,
      approaches,
      dropReasons,
    };
  };

  return {
    overall: tally(counted),
    byCell: Object.fromEntries([...cells].map(([k, rs]) => [k, tally(rs)])),
    excluded,
  };
}

/**
 * Cost per run, reported separately for prospecting and full runs, by stage, and by
 * lane | model | variant within each. Scoring cost is reported on its own line.
 * Runs rejected by the leak check were never sent and cost nothing; they are not counted.
 */
export function summarizeCosts(runs: RunRecord[], scores: RunScore[]) {
  const sent = runs.filter((r) => r.cost && r.status !== "rejected_leak");
  const groups = new Map<string, Map<string, number[]>>();
  for (const r of sent) {
    const top = `${r.purpose ?? "unlabeled"} | stage ${r.stage}`;
    const cell = `${r.lane.lane} | ${r.servedModel ?? r.lane.model} | ${r.variantId}`;
    const g = groups.get(top) ?? new Map<string, number[]>();
    g.set(cell, [...(g.get(cell) ?? []), r.cost!.usd]);
    groups.set(top, g);
  }
  const byPurposeAndStage = [...groups.entries()].sort().map(([group, cells]) => ({
    group,
    ...costStats([...cells.values()].flat()),
    cells: [...cells.entries()].sort().map(([cell, v]) => ({ cell, ...costStats(v) })),
  }));
  const scoring = costStats(scores.map((s) => s.scorer.cost?.usd).filter((v): v is number => typeof v === "number"));
  const unpriced = [...new Set(sent.map((r) => r.cost!.unpriced).filter(Boolean))];
  const withoutCost = runs.filter((r) => !r.cost && ["completed", "refused", "stopped_needs_person"].includes(r.status)).length;
  return {
    note: "Estimates at list prices from the token and search counts the API reported. Prospecting and full runs are kept apart.",
    priceVersions: [...new Set(sent.map((r) => r.cost!.priceVersion))],
    byPurposeAndStage,
    scoring,
    totalUsd: Math.round((sent.reduce((a, r) => a + r.cost!.usd, 0) + scoring.totalUsd) * 1e6) / 1e6,
    ...(unpriced.length ? { unpricedModels: unpriced } : {}),
    ...(withoutCost ? { finishedRunsWithoutCost: withoutCost } : {}),
  };
}
