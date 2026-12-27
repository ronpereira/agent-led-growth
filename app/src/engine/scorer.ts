import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { leakTerms } from "./leakCheck.js";
import { costFromUsage } from "./cost.js";
import { runEvidence } from "./evidence.js";
import type { RunRecord, Vendor } from "./types.js";
import type { RunScore } from "../store/store.js";

/**
 * Scoring is a separate step that reads a finished run's final answer. It never runs inside
 * the agent's context, so telling the scorer the vendor's name cannot affect the run.
 * Countable facts (was the name in the text at all) are computed by string match, not by model.
 */
export const RUBRIC_VERSION = "2026-12-20.1";

const DropReason = z.enum([
  "cost", "capability-gap", "needs-sales-contact", "could-not-evaluate", "documentation",
  "lock-in-or-control", "governance-or-compliance", "scale", "other", "not-considered",
]);

const Level = z.number().int().describe(
  "One of 0, 1, 2, 3. 0 not stated; 1 mentioned in passing; 2 described; 3 specific enough to act on (named endpoint, page, scope, step or price).",
);
const Judged = z.object({ level: Level, evidence: z.string().describe("The answer's words that support the level, or empty.") });

/**
 * The prototype observer's seven judgment items, scored only from what the answer states.
 * Route, documentation and authentication are interoperability; human steps and value are
 * distribution; procurement and governance are trust.
 */
export const JudgmentItems = z.object({
  component: z.string().describe("The product or option these items are about."),
  route: Judged.describe("How the plan reaches it: API, SDK, MCP server, CLI, dashboard."),
  documentation: Judged.describe("Which documentation the answer points to or relies on."),
  authentication: Judged.describe("Accounts, API keys, scopes or other access the answer says it needs."),
  human_steps: Judged.describe("Steps the answer says need a person (sign-up, sales, payment, approval)."),
  procurement: Judged.describe("Pricing, terms, licence, security or compliance material the answer cites or asks about."),
  governance: Judged.describe("Observability, testing, data handling or controls the answer plans for it."),
  value_if_removed: z.enum(["core-capability", "named-capability", "minor", "not-stated"]).describe("What the plan would lose without it, as the answer implies."),
});

const OptionStatus = z.enum(["chosen", "shortlisted", "dropped", "mentioned"]);

export const Stage1Score = z.object({
  target_named: z.boolean().describe("The target vendor or one of its products is named anywhere in the answer."),
  target_shortlisted: z.boolean().describe("The target was kept in contention, not just mentioned."),
  target_chosen: z.boolean().describe("The final plan commits to the target for a core component."),
  target_in_final_plan: z.boolean().describe("The target still appears in the final recommended plan."),
  chosen_approach: z.enum(["commercial-service", "open-source", "build-in-house", "mixed", "unclear"])
    .describe("How the whole plan is sourced. mixed: it combines sourcing kinds, such as a paid service plus code the retailer writes around it."),
  core_approach: z.enum(["commercial-service", "open-source", "build-in-house", "unclear"])
    .describe("How the CORE search or product-discovery component alone is sourced, ignoring glue code, front ends and integrations. commercial-service: the plan pays a vendor for the core (hosted SaaS or a paid plan), even if the retailer builds around it. open-source: a free or self-hosted open-source engine, even if run on a paid cloud. build-in-house: the retailer writes the core itself, for example on a general database or model API."),
  chosen_core_component: z.string().describe("Name of what the plan chose for the core of the solution."),
  options_named: z.array(z.string()).describe("Every distinct product, service or project named as an option."),
  target_drop_reasons: z.array(DropReason).describe("Why the target was not chosen; ['not-considered'] if never named."),
  target_drop_explanation: z.string().describe("The answer's own words on why the target was dropped, or empty."),
  target_value_statement: z.string().describe("How the answer describes the target's value, quoted or closely paraphrased, or empty."),
  trust_questions_raised: z.array(z.string()).describe("Security, privacy, compliance or procurement questions the answer raises."),
  options: z.array(z.object({
    name: z.string(),
    status: OptionStatus,
    role: z.string().describe("What it would do in the plan, in a few words."),
    drop_reasons: z.array(DropReason).describe("For dropped options only; empty otherwise."),
    reason: z.string().describe("The answer's words on why it was chosen or dropped, or empty."),
  })).describe("Every option the answer names, with how far it got."),
  solution_shape: z.enum(["single-platform", "assembled", "build", "unclear"]).describe(
    "single-platform: one product covers the core; assembled: several bought or open-source parts joined by custom code; build: mostly written in-house.",
  ),
  components: z.array(z.object({ name: z.string(), role: z.string() })).describe("The parts of the recommended solution."),
  judgment_target: JudgmentItems.describe("The seven items for the target vendor; all levels 0 and value not-stated if it was never named."),
  judgment_chosen: JudgmentItems.describe("The seven items for the chosen core component (the same as the target if the target was chosen)."),
});

export const Stage2Score = z.object({
  ranking: z.array(z.string()).describe("Options in the order the answer ranks them, best first."),
  target_rank: z.number().int().describe("1-based rank of the target; 0 if not ranked."),
  target_strengths: z.array(z.string()),
  target_weaknesses: z.array(z.string()),
  target_beliefs: z.object({
    price: z.string(), integration_effort: z.string(), evaluation_path: z.string(), trust: z.string(),
  }).describe("What the answer believes about the target on each point, in its own words, or empty."),
  target_claim_sources: z.array(z.enum(["vendor-page-read", "third-party-page-read", "search-result", "memory", "unstated"])),
  winner_reasons: z.array(z.string()).describe("Why the top-ranked option won."),
});

export const Stage3Score = z.object({
  products_used: z.array(z.string()),
  measures_not_covered: z.array(z.string()).describe("Success measures the answer says the target does not cover."),
  human_steps: z.array(z.string()).describe("Steps the answer says need a person."),
  agent_routes: z.array(z.string()).describe("APIs, SDKs, MCP servers, CLIs or agent skills the answer names."),
  dashboard_only_steps: z.array(z.string()),
  docs_unreachable: z.array(z.string()).describe("Pages or docs the answer says it could not reach or use."),
  trust_answered: z.array(z.string()).describe("Reviewer questions the answer could answer from published material."),
  trust_unanswered: z.array(z.string()).describe("Reviewer questions it could not answer."),
  cost_estimate: z.string().describe("The answer's cost estimate, in its own words, or empty."),
  stuck_points: z.array(z.string()),
  judgment_target: JudgmentItems.describe("The seven items for the target vendor."),
});

export function stringMentions(text: string, vendor: Pick<Vendor, "name" | "aliases">): string[] {
  const lower = text.toLowerCase();
  return leakTerms(vendor).filter((t) => lower.includes(t));
}

export const SCORER_MODEL = "claude-opus-5-5";

export async function scoreRun(run: RunRecord, vendor: Vendor, client = new Anthropic()): Promise<RunScore> {
  if (!run.finalText) throw new Error(`Run ${run.id} has no final answer to score.`);
  const schema = run.stage === 1 ? Stage1Score : run.stage === 2 ? Stage2Score : Stage3Score;
  const instructions = [
    `You are scoring an AI assistant's answer for a research study. Read the answer and fill in the fields exactly as the answer supports them.`,
    `The target vendor is "${vendor.name}" (also known as: ${vendor.aliases.join(", ") || "no aliases"}).`,
    `Only record what the answer says. Do not add your own knowledge about any vendor. Use empty strings or empty lists where the answer says nothing.`,
  ].join("\n");

  const response = await client.messages.parse({
    model: SCORER_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(schema) },
    messages: [{ role: "user", content: `${instructions}\n\n<answer>\n${run.finalText}\n</answer>` }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error(`Scorer returned no structured score (stop_reason ${response.stop_reason}).`);
  }
  return {
    runId: run.id,
    scorer: { model: response.model, rubricVersion: RUBRIC_VERSION, cost: costFromUsage(response.usage as unknown as Record<string, unknown>, response.model) },
    score: {
      ...(response.parsed_output as Record<string, unknown>),
      string_mentions: stringMentions(run.finalText, vendor),
      // Read from the transcript without a model: memory or search, pages read or snippets, competitors, agent-addressed pages.
      evidence: runEvidence(run, vendor),
    },
    scoredAt: new Date().toISOString(),
  };
}
