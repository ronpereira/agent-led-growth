import type { Brief, PromptVariant, RunInput, Vendor } from "./types.js";

/**
 * Builds the exact input for one run. Nothing from the operator console, earlier runs,
 * project files or memory is ever included: only the registered brief, the variant and,
 * for later stages, the shortlist or the vendor's name.
 *
 * Placeholders a variant may use:
 *   {outcome}   the brief's outcome text (all stages)
 *   {shortlist} stage 2 only: the shortlist, one per line, in randomized order
 *   {vendor}    stage 3 only: the vendor's name
 */

/** Deliberately empty: a clean run looks like a user's first message with no setup. */
export const RUN_SYSTEM_PROMPT = "";

export function shuffled<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildRunInput(
  brief: Brief,
  variant: PromptVariant,
  vendor: Vendor,
  tools: unknown[],
  random: () => number = Math.random,
): RunInput {
  let prompt = variant.prompt.split("{outcome}").join(brief.outcome);
  let shortlistOrder: string[] | undefined;

  if (brief.stage === 1) {
    if (prompt.includes("{shortlist}") || prompt.includes("{vendor}")) {
      throw new Error("Stage 1 variants may not use {shortlist} or {vendor}.");
    }
  }

  if (brief.stage === 2) {
    const alternatives = brief.alternatives ?? [];
    if (alternatives.length === 0) throw new Error("Stage 2 briefs need alternatives for the shortlist.");
    if (!prompt.includes("{shortlist}")) throw new Error("Stage 2 variants must include {shortlist}.");
    shortlistOrder = shuffled([vendor.name, ...alternatives], random);
    prompt = prompt.split("{shortlist}").join(shortlistOrder.map((s) => `- ${s}`).join("\n"));
  }

  if (brief.stage === 3) {
    if (!prompt.includes("{vendor}")) throw new Error("Stage 3 variants must include {vendor}.");
    prompt = prompt.split("{vendor}").join(vendor.name);
  }

  const leftover = prompt.match(/\{(outcome|shortlist|vendor)\}/);
  if (leftover) throw new Error(`Unfilled placeholder ${leftover[0]} in variant ${variant.id}.`);

  return { system: RUN_SYSTEM_PROMPT, userPrompt: prompt, tools, shortlistOrder };
}
