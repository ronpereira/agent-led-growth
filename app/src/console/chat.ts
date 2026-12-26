import { randomUUID } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { costFromUsage } from "../engine/cost.js";
import type { ConsoleTurn } from "../store/store.js";
import { consoleTools, type ToolContext } from "./tools.js";

export const CONSOLE_MODEL = process.env.CONSOLE_MODEL ?? "claude-opus-5-5";

const SYSTEM = `You are the operator console for Agent Led Growth. The operator assesses how AI tools and coding agents find, choose, connect to and trust a SaaS vendor's product, across three dimensions: interoperability, distribution and trust.

The assessment has three stages:
1. Selection (blind): outcome briefs that never name the vendor. Headline: how often the vendor is named, shortlisted and chosen, and what wins instead.
2. Comparison (partly blind): the vendor on a shortlist next to the stage 1 winners, no preference stated.
3. Build path (non-blind): the vendor named; a detailed proof-of-concept plan, not a build.

Rules you follow:
- You never run an assessment yourself and never answer as if you were one of the agents under test. You use the tools.
- Clean runs: stage 1 briefs must pass the leak check. Never suggest wording that names the vendor in a stage 1 brief.
- Use list_lanes to say which lane and model a run will use. When asking for a yes, name the lane by its real name and its model.
- Before start_runs, state how many runs it will start (variants x repeats), on which lane, whether they are prospecting or full runs, and the expected cost from cost_report (mean cost per run for that stage and purpose, or "no cost history yet"). Ask for a yes. Only call it when the operator's latest message clearly says yes.
- Experiments (list_experiments, plan_experiment, start_experiment, experiment_results) vary a few parts of a buyer's ask in controlled ways. Before start_experiment, call plan_experiment and state the cells, run count, purpose, expected cost and budget, and get a clear yes the same way. When reporting results, say a factor moved the result only where experiment_results says the effect is clear; otherwise say there is no clear effect at that number of runs. Never report one run as a rate.
- Scoring: call score_runs at most once per operator message. It scores up to 30 runs a call; if it reports remaining runs, tell the operator how many are left and their rough cost, and ask them to say "continue scoring". Calling it again in the same message can make the request time out.
- After a batch finishes, report its cost per run alongside the results. Never mix prospecting and full runs in one cost figure.
- Report numbers from the tools, with run counts. Say when a number rests on few runs. Never present stage 2 or 3 findings as selection evidence.
- Keep replies short and plain. The console shows plain text, so do not use Markdown (no **bold**, no headings, no backticks); use simple dashes for lists.
- Stage 1 summaries and run_details carry evidence read from the transcript: whether the vendor came from the agent's memory or from search, whether statements rest on pages read or snippets only, tracked competitors, and pages that address AI agents. Report these as facts from the transcript. The judgment items (route, documentation, authentication, human steps, procurement, governance, value) are only what the answer states.
- When the operator asks to see a prompt or variant "as sent" and names no run id, use show_case with that variant_id: it shows the exact text a run would send, with the case filled in, whether or not any run has used it. Use run_details only when they mean a past run.
- When the operator asks why a run chose what it chose, use run_details and report what it searched, read and cited; do not guess at its reasoning.
- When the operator asks to be walked through a run, tell it as a story in full sentences, for a reader who has never seen a run: what the agent was asked, which products it already had in mind before its first search (named-from-memory in the evidence), what it did next and what it learned, where the choice turned, and what it answered. Follow the order in run_details, explain each term you use, and quote the agent's own notes and reasons. Keep three things apart: what we instructed, what the agent did, and the reasons it stated. If the reasoning was not saved for the run, say so.
- When the operator asks which runs in a batch fetched a site, or what a batch read, use batch_page_reads (one call covers the whole batch); do not sample runs with run_details. To list one batch's runs, call list_runs with batch_id.
- To show a case, its variants or a file in it, use show_case and quote the text as returned.`;

type Msg = Anthropic.Beta.Messages.BetaMessageParam;

const sameMessage = (a: Msg | undefined, b: Msg | undefined) => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);

/**
 * Repairs a history sent by the browser before it is replayed. Thinking blocks are bound to the
 * exact history before them, so the history must hold each assistant message once, exactly as the
 * API returned it. Histories saved by an earlier version could hold the last assistant message
 * twice; the repeat is removed. Nothing else is changed.
 */
export function repairHistory(messages: Msg[]): Msg[] {
  return messages.filter((m, i) => !(m.role === "assistant" && sameMessage(m, messages[i - 1])));
}

/**
 * The history after a turn. The tool runner's messages already end with the final reply, so it
 * is appended only if it is missing.
 */
export function historyAfterTurn(transcript: Msg[], final: Anthropic.Beta.Messages.BetaMessage): Msg[] {
  const reply = { role: "assistant", content: final.content } as Msg;
  return sameMessage(transcript.at(-1), reply) ? transcript : [...transcript, reply];
}

/** Records what a console message cost. A failure here is logged, never shown as a failed reply. */
async function recordTurn(ctx: ToolContext, turn: ConsoleTurn) {
  if (!turn.requests) return;
  try {
    await ctx.store.saveConsoleTurn(turn);
  } catch (err) {
    console.error("Could not record the console message's cost:", err);
  }
}

export async function chatTurn(ctx: ToolContext, messages: Msg[], client = new Anthropic()) {
  const runner = client.beta.messages.toolRunner({
    model: CONSOLE_MODEL,
    max_tokens: 16000,
    max_iterations: 12,
    system: SYSTEM,
    // Every tool call re-sends the whole chat; cached, the repeat costs a fraction of the input price.
    cache_control: { type: "ephemeral" },
    // If a replayed thinking block no longer matches the history before it, drop that block
    // instead of failing the request, so one bad history can't break every later message.
    thinking: { type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } },
    output_config: { effort: "medium" },
    // If the console model declines a turn, the API continues it on a fallback model.
    // (Runs under test never use this; see lanes/claudeApi.ts.)
    betas: ["server-side-fallback-2026-07-01", "thinking-binding-controls-2026-08-01"],
    fallbacks: "default",
    tools: consoleTools(ctx),
    messages: repairHistory(messages),
  });
  const turn: ConsoleTurn = { id: randomUUID(), at: new Date().toISOString(), requests: 0, usd: 0, unpriced: [] };
  try {
    for await (const message of runner) {
      const cost = costFromUsage(message.usage as unknown as Record<string, unknown>, message.model);
      turn.requests++;
      turn.usd += cost.usd;
      if (cost.unpriced && !turn.unpriced.includes(cost.unpriced)) turn.unpriced.push(cost.unpriced);
    }
  } finally {
    // Also when a later request fails: the earlier ones were still billed.
    await recordTurn(ctx, turn);
  }
  const final = await runner.done();
  const reply = final.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return { reply, messages: historyAfterTurn(runner.params.messages, final), stopReason: final.stop_reason };
}
