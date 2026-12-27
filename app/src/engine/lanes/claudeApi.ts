import Anthropic from "@anthropic-ai/sdk";
import { addUsage } from "../cost.js";
import type { Lane, LaneConfig, LaneResult, RunInput } from "../types.js";

/**
 * Chat-assistant lane: Claude through the Messages API with web search and web fetch.
 *
 * Clean by construction: every run is a new request with a single user message, no
 * system prompt, no memory, no files and no prior turns. The model id is pinned and the
 * model the API reports serving is logged.
 *
 * Server-side refusal fallbacks are deliberately NOT enabled: a fallback would switch the
 * model under test mid-run. A refusal is recorded as its own run status instead.
 *
 * Prompt caching is on. A run is many steps inside one request, and each step re-reads every page
 * and search result so far; without a cache_control marker the API bills all of it at the full
 * input price every time. With one, it also caches after each search or fetch result. Caching
 * changes the bill, not the answer, so it is not one of the logged experiment settings.
 * https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching
 */
export interface ClaudeApiLaneOptions {
  model?: string;
  effort?: "low" | "medium" | "high" | "xhigh" | "max";
  maxSearches?: number;
  maxFetches?: number;
  maxTokens?: number;
  /** Safety cap on pause_turn continuations within one run. */
  maxContinuations?: number;
  client?: Anthropic;
}

export function createClaudeApiLane(opts: ClaudeApiLaneOptions = {}): Lane {
  const model = opts.model ?? "claude-opus-5-5";
  const effort = opts.effort ?? "high";
  const maxTokens = opts.maxTokens ?? 64000;
  const maxContinuations = opts.maxContinuations ?? 8;
  const tools = [
    { type: "web_search_20260318" as const, name: "web_search" as const, max_uses: opts.maxSearches ?? 20 },
    { type: "web_fetch_20260318" as const, name: "web_fetch" as const, max_uses: opts.maxFetches ?? 20 },
  ];

  const config: LaneConfig = {
    lane: "claude-api-web",
    model,
    settings: { effort, maxTokens, maxContinuations, tools },
  };

  let client = opts.client;

  return {
    config,
    description: `Chat assistant: ${model} through the Claude API with web search and web fetch, effort ${effort}. One message per run, no system prompt, no memory, no files.`,
    aliases: ["chat", "chat assistant", "claude", "claude chat", "claude api", "api", "web"],
    toolsForLog: () => tools,
    async run(input: RunInput): Promise<LaneResult> {
      client ??= new Anthropic();
      const messages: Anthropic.MessageParam[] = [{ role: "user", content: input.userPrompt }];
      const transcript: unknown[] = [{ role: "user", content: input.userPrompt }];
      const usageTotals: Record<string, number> = {};
      let last: Anthropic.Message | undefined;

      for (let turn = 0; turn <= maxContinuations; turn++) {
        const stream = client.messages.stream({
          model,
          max_tokens: maxTokens,
          cache_control: { type: "ephemeral" },
          ...(input.system ? { system: input.system } : {}),
          // Ask for a readable summary of the reasoning. It changes what comes back, not what the
          // model generates or costs (docs/decisions/2026-12-27-save-reasoning-summaries.md).
          thinking: { type: "adaptive", display: "summarized" },
          output_config: { effort },
          tools,
          messages,
        });
        last = await stream.finalMessage();
        transcript.push({ role: "assistant", content: last.content, stop_reason: last.stop_reason, model: last.model });
        addUsage(usageTotals, last.usage as unknown as Record<string, unknown>);
        if (last.stop_reason !== "pause_turn") break;
        messages.push({ role: "assistant", content: last.content });
      }

      if (!last) throw new Error("No response from the API.");
      const finalText = last.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();

      return {
        finalText,
        transcript,
        servedModel: last.model,
        stopReason: last.stop_reason ?? "unknown",
        usage: usageTotals,
      };
    },
  };
}
