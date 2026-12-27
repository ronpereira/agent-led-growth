import type { RunRecord, Vendor } from "./types.js";
import { costStats } from "./cost.js";
import type { ConsoleTurn, RunScore } from "../store/store.js";

export interface Rate { count: number; of: number; rate: number }

const rate = (count: number, of: number): Rate => ({ count, of, rate: of ? Math.round((count / of) * 1000) / 1000 : 0 });

const bump = (o: Record<string, number>, k: string) => { o[k] = (o[k] ?? 0) + 1; };

function tierRollup(scores: Record<string, unknown>[], vendor?: Pick<Vendor, "competitors">) {
  const tiers = [...new Set((vendor?.competitors ?? []).map((c) => c.tier).filter((t): t is number => typeof t === "number"))].sort();
  const withEv = scores.filter((x) => x.evidence);
  return Object.fromEntries(tiers.map((t) => {
    const names = new Set((vendor?.competitors ?? []).filter((c) => c.tier === t).map((c) => c.name));
    const named = withEv.filter((x) => ((x.evidence as any).competitors ?? []).some((c: any) => names.has(c.name) && c.namedInText)).length;
    const chosen = scores.filter((x) => ((x.options as any[]) ?? []).some((o) => o.status === "chosen" && [...names].some((n) => norm(String(o.name)).includes(norm(n)) || (vendor?.competitors ?? []).some((c) => c.name === n && c.aliases.some((a) => a.length >= 3 && norm(String(o.name)).includes(norm(a))))))).length;
    return [`tier ${t}`, { vendors: names.size, anyNamed: rate(named, withEv.length), anyChosen: rate(chosen, scores.length) }];
  }));
}
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "");

/**
 * Stage 1 headline numbers, broken down by lane, model and variant. Only blind, completed, scored runs count.
 * Pass the vendor to get competitor presence and "other entrants" (options that are neither the vendor nor a tracked competitor).
 */
export function summarizeStage1(runs: RunRecord[], scores: RunScore[], vendor?: Pick<Vendor, "name" | "aliases" | "competitors">) {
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
    const provenance: Record<string, number> = {};
    const basis: Record<string, number> = {};
    const shapes: Record<string, number> = {};
    const otherEntrants: Record<string, number> = {};
    const competitors: Record<string, { named: number; chosen: number; fromMemory: number; pageRead: number }> = {};
    let agentAddressed = 0;
    let withEvidence = 0;
    const known = vendor ? [vendor, ...(vendor.competitors ?? [])].flatMap((v) => [v.name, ...v.aliases]).map(norm).filter((t) => t.length >= 3) : [];
    for (const x of s) {
      const ev = x.evidence as any;
      if (ev) {
        withEvidence++;
        bump(provenance, ev.target.provenance);
        bump(basis, ev.target.basis);
        if (ev.agentAddressedPages?.length) agentAddressed++;
        for (const c of ev.competitors ?? []) {
          const row = (competitors[c.name] ??= { named: 0, chosen: 0, fromMemory: 0, pageRead: 0 });
          if (c.namedInText) row.named++;
          if (c.provenance === "named-from-memory") row.fromMemory++;
          if (c.basis === "page-read") row.pageRead++;
        }
      }
      if (x.solution_shape) bump(shapes, String(x.solution_shape));
      // A run counts a competitor as chosen at most once, even if the plan lists it twice (for example hosted and self-hosted).
      const chosenHere = new Set<string>();
      for (const o of (x.options as any[]) ?? []) {
        const n = norm(String(o.name ?? ""));
        const comp = vendor?.competitors?.find((c) => [c.name, ...c.aliases].some((t) => t.length >= 3 && n.includes(norm(t))));
        if (comp && o.status === "chosen" && !chosenHere.has(comp.name)) {
          chosenHere.add(comp.name);
          (competitors[comp.name] ??= { named: 0, chosen: 0, fromMemory: 0, pageRead: 0 }).chosen++;
        }
        if (vendor && n && !known.some((t) => n.includes(t))) bump(otherEntrants, String(o.name));
      }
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
      buildOrOpenSource: rate(s.filter((x) => { const a = x.core_approach ?? x.chosen_approach; return a === "build-in-house" || a === "open-source"; }).length, s.length),
      winners,
      approaches,
      dropReasons,
      solutionShapes: shapes,
      evidence: {
        runsWithEvidence: withEvidence,
        /** How the agent first came to the vendor: from memory, from search results, or only in its answer. */
        targetProvenance: provenance,
        /** What its statements about the vendor rest on: pages read, snippets only, or memory. */
        targetBasis: basis,
        runsWithAgentAddressedPages: agentAddressed,
      },
      competitors: Object.fromEntries(Object.entries(competitors).map(([k, v]) => {
        const meta = vendor?.competitors?.find((c) => c.name === k);
        return [k, {
          tier: meta?.tier ?? null, procurement: meta?.procurement ?? null,
          named: rate(v.named, withEvidence), chosen: rate(v.chosen, s.length), fromMemory: rate(v.fromMemory, withEvidence), pageRead: rate(v.pageRead, withEvidence),
        }];
      })),
      /** Per tier of the candidate set: in how many runs at least one of its vendors was named, and chosen. */
      tiers: tierRollup(s, vendor),
      otherEntrants,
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
/** Console chat spend. It is not tied to a vendor, so it is reported beside the run costs, never inside them. */
export function summarizeConsoleCosts(turns: ConsoleTurn[]) {
  const { runs: messages, ...stats } = costStats(turns.map((t) => t.usd));
  const unpriced = [...new Set(turns.flatMap((t) => t.unpriced))];
  return {
    note: "What the operator's console messages cost, for all vendors together. Not included in totalUsd. Recorded since 2026-12-22.",
    messages,
    ...stats,
    ...(unpriced.length ? { unpricedModels: unpriced } : {}),
  };
}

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
  // The strengths read (engine/strengths.ts) is a separate paid pass over runs already scored.
  const strengths = costStats(scores.map((s) => (s.score.strengths as { cost?: { usd?: number } } | undefined)?.cost?.usd).filter((v): v is number => typeof v === "number"));
  const unpriced = [...new Set(sent.map((r) => r.cost!.unpriced).filter(Boolean))];
  const lost = runs.flatMap((r) => (r.lostCostUsd === undefined ? [] : [r.lostCostUsd]));
  const withoutCost = runs.filter((r) => !r.cost && ["completed", "refused", "stopped_needs_person"].includes(r.status)).length;
  return {
    note: "Estimates at list prices from the token and search counts the API reported. Prospecting and full runs are kept apart.",
    priceVersions: [...new Set(sent.map((r) => r.cost!.priceVersion))],
    byPurposeAndStage,
    scoring,
    ...(strengths.runs ? { strengthsScoring: strengths } : {}),
    totalUsd: Math.round((sent.reduce((a, r) => a + r.cost!.usd, 0) + scoring.totalUsd + strengths.totalUsd) * 1e6) / 1e6,
    ...(unpriced.length ? { unpricedModels: unpriced } : {}),
    ...(withoutCost ? { finishedRunsWithoutCost: withoutCost } : {}),
    ...(lost.length ? { interruptedByRestart: { runs: lost.length, estimatedUsd: costStats(lost).totalUsd, note: "Rough: each is counted at the highest cost of a run like it. Not in totalUsd." } } : {}),
  };
}
