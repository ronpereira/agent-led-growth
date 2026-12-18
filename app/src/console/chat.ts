import Anthropic from "@anthropic-ai/sdk";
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
- Before start_runs, state how many runs it will start (variants x repeats), on which lane, whether they are prospecting or full runs, and the expected cost from cost_report (mean cost per run for that stage and purpose, or "no cost history yet"). Ask for a yes. Only call it when the operator's latest message clearly says yes.
- After a batch finishes, report its cost per run alongside the results. Never mix prospecting and full runs in one cost figure.
- Report numbers from the tools, with run counts. Say when a number rests on few runs. Never present stage 2 or 3 findings as selection evidence.
- Keep replies short and plain.`;

export async function chatTurn(ctx: ToolContext, messages: Anthropic.Beta.Messages.BetaMessageParam[], client = new Anthropic()) {
  const runner = client.beta.messages.toolRunner({
    model: CONSOLE_MODEL,
    max_tokens: 16000,
    max_iterations: 12,
    system: SYSTEM,
    output_config: { effort: "medium" },
    // If the console model declines a turn, the API continues it on a fallback model.
    // (Runs under test never use this; see lanes/claudeApi.ts.)
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    tools: consoleTools(ctx),
    messages,
  });
  const final = await runner.runUntilDone();
  const transcript = runner.params.messages;
  const reply = final.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return { reply, messages: [...transcript, { role: "assistant" as const, content: final.content }], stopReason: final.stop_reason };
}
