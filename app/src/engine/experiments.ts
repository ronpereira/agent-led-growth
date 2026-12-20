import { hashContent } from "./canonical.js";
import type { BriefContent, ExperimentMeta, PromptVariant, Stage } from "./types.js";

/**
 * Programmatic variant testing (docs/strategy/variant-testing.md).
 *
 * An experiment file names a few factors a real buyer's ask can vary in. Each factor has
 * two or three levels, each a short snippet a buyer might write. A template puts the
 * snippets together with `{factor:<id>}` placeholders. The generator turns the design into
 * cells (one combination of levels each), renders one prompt per cell, and the whole set is
 * frozen as one brief. Nothing is generated during a run.
 */

export interface ExperimentLevel {
  id: string;
  /** Text put into the template. May be empty, for "not stated". Never names a vendor. */
  text: string;
  /** Plain words for the readout. */
  label?: string;
}

export interface ExperimentFactor {
  id: string;
  /** The question this factor answers, for the readout. */
  question: string;
  /** Level id used in the baseline cell. */
  baseline: string;
  levels: ExperimentLevel[];
}

export interface Experiment {
  id: string;
  stage: Stage;
  title: string;
  description?: string;
  /** Prompt with `{factor:<id>}` placeholders, and optionally `{outcome}`. */
  template: string;
  factors: ExperimentFactor[];
  /** one-at-a-time: the baseline cell plus one cell per non-baseline level. full: every combination. */
  design: "one-at-a-time" | "full";
  /** Default repeats per cell. */
  repeats: number;
  /**
   * one-at-a-time only: repeats for the shared baseline cell. Every level is compared with it,
   * so extra runs there narrow every comparison at once.
   */
  baselineRepeats?: number;
  /** Default budget for one batch of this experiment, in US dollars at list prices. */
  budgetUsd: number;
  purpose?: "prospecting" | "full";
}

export interface Cell {
  id: string;
  levels: Record<string, string>;
}

const ID = /^[a-z0-9][a-z0-9-]*$/;

/** Throws with a plain message if the experiment is malformed. */
export function validateExperiment(exp: Experiment): void {
  if (!ID.test(exp.id ?? "")) throw new Error("Experiment id must be lowercase letters, digits and hyphens.");
  if (![1, 2, 3].includes(exp.stage)) throw new Error("Experiment stage must be 1, 2 or 3.");
  if (!["one-at-a-time", "full"].includes(exp.design)) throw new Error("design must be one-at-a-time or full.");
  if (!Number.isInteger(exp.repeats) || exp.repeats < 1 || exp.repeats > 50) throw new Error("repeats must be 1 to 50.");
  if (exp.baselineRepeats !== undefined) {
    if (exp.design !== "one-at-a-time") throw new Error("baselineRepeats applies only to a one-at-a-time design.");
    if (!Number.isInteger(exp.baselineRepeats) || exp.baselineRepeats < 1 || exp.baselineRepeats > 50) throw new Error("baselineRepeats must be 1 to 50.");
  }
  if (!(exp.budgetUsd > 0)) throw new Error("budgetUsd must be more than 0.");
  if (!exp.factors?.length) throw new Error("An experiment needs at least one factor.");
  const fids = new Set<string>();
  for (const f of exp.factors) {
    if (!ID.test(f.id)) throw new Error(`Factor id ${f.id} must be lowercase letters, digits and hyphens.`);
    if (fids.has(f.id)) throw new Error(`Factor ${f.id} appears twice.`);
    fids.add(f.id);
    if (f.levels.length < 2 || f.levels.length > 3) throw new Error(`Factor ${f.id} needs two or three levels.`);
    const lids = new Set(f.levels.map((l) => l.id));
    if (lids.size !== f.levels.length) throw new Error(`Factor ${f.id} has duplicate level ids.`);
    for (const l of f.levels) if (!ID.test(l.id)) throw new Error(`Level id ${l.id} must be lowercase letters, digits and hyphens.`);
    if (!lids.has(f.baseline)) throw new Error(`Factor ${f.id}: baseline ${f.baseline} is not one of its levels.`);
    if (!exp.template.includes(`{factor:${f.id}}`)) throw new Error(`The template has no {factor:${f.id}} placeholder.`);
  }
  const unknown = [...exp.template.matchAll(/\{factor:([^}]+)\}/g)].map((m) => m[1]).filter((id) => !fids.has(id));
  if (unknown.length) throw new Error(`The template uses unknown factors: ${unknown.join(", ")}.`);
}

export function baselineLevels(exp: Experiment): Record<string, string> {
  return Object.fromEntries(exp.factors.map((f) => [f.id, f.baseline]));
}

/** The cells the design calls for, in a fixed order. */
export function experimentCells(exp: Experiment): Cell[] {
  const base = baselineLevels(exp);
  if (exp.design === "one-at-a-time") {
    const cells: Cell[] = [{ id: "base", levels: base }];
    for (const f of exp.factors) {
      for (const l of f.levels) {
        if (l.id === f.baseline) continue;
        cells.push({ id: `${f.id}=${l.id}`, levels: { ...base, [f.id]: l.id } });
      }
    }
    return cells;
  }
  let combos: Record<string, string>[] = [{}];
  for (const f of exp.factors) combos = combos.flatMap((c) => f.levels.map((l) => ({ ...c, [f.id]: l.id })));
  return combos.map((levels) => ({ id: exp.factors.map((f) => `${f.id}=${levels[f.id]}`).join(","), levels }));
}

/** Fills the template for one cell. Empty snippets leave no stray blank lines or double spaces. */
export function renderCell(exp: Experiment, cell: Cell): string {
  let text = exp.template;
  for (const f of exp.factors) {
    const level = f.levels.find((l) => l.id === cell.levels[f.id]);
    if (!level) throw new Error(`Cell ${cell.id}: unknown level ${cell.levels[f.id]} for ${f.id}.`);
    text = text.split(`{factor:${f.id}}`).join(level.text.trim());
  }
  return text
    .split("\n")
    .map((line) => line.replace(/ {2,}/g, " ").replace(/ +([.,;:])/g, "$1").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function experimentVariants(exp: Experiment): PromptVariant[] {
  validateExperiment(exp);
  return experimentCells(exp).map((cell) => ({ id: cell.id, prompt: renderCell(exp, cell), factors: cell.levels }));
}

export function experimentMeta(exp: Experiment): ExperimentMeta {
  return { id: exp.id, hash: hashContent(exp), design: exp.design, baseline: baselineLevels(exp) };
}

/** Brief content for an experiment: every cell is one variant, frozen together under one hash. */
export function experimentBriefContent(exp: Experiment, vendorId: string, outcome: string): BriefContent {
  return {
    vendorId,
    stage: exp.stage,
    title: exp.title,
    outcome,
    variants: experimentVariants(exp),
    experiment: experimentMeta(exp),
  };
}

/** Repeats per cell id: the experiment's repeats (or an override), with baselineRepeats for the base cell. */
export function experimentRepeats(exp: Experiment, override?: number): { repeats: number; byVariant: Record<string, number> } {
  const repeats = override ?? exp.repeats;
  const byVariant: Record<string, number> = {};
  if (exp.design === "one-at-a-time" && exp.baselineRepeats !== undefined && override === undefined) byVariant.base = exp.baselineRepeats;
  return { repeats, byVariant };
}

/** Total runs for one batch of the experiment. */
export function experimentRunCount(exp: Experiment, override?: number): number {
  const { repeats, byVariant } = experimentRepeats(exp, override);
  return experimentCells(exp).reduce((n, c) => n + (byVariant[c.id] ?? repeats), 0);
}
