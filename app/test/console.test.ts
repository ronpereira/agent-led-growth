import { test } from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { chatTurn, repairHistory } from "../src/console/chat.ts";
import { createClaudeApiLane } from "../src/engine/lanes/claudeApi.ts";
import { summarizeConsoleCosts } from "../src/engine/summary.ts";
import type { ConsoleTurn } from "../src/store/store.ts";

/** A fake API: odd calls ask for a tool, even calls answer. Every assistant turn carries a signed thinking block. */
function fakeClient() {
  const bodies: Record<string, any>[] = [];
  const headers: Headers[] = [];
  let n = 0;
  const fetch = async (_url: unknown, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body)));
    headers.push(new Headers(init.headers));
    n++;
    const content = n % 2 === 1
      ? [{ type: "thinking", thinking: "", signature: `sig${n}` }, { type: "tool_use", id: `tu${n}`, name: "list_vendors", input: {} }]
      : [{ type: "thinking", thinking: "", signature: `sig${n}` }, { type: "text", text: `reply ${n}` }];
    const body = { id: `m${n}`, type: "message", role: "assistant", model: "claude-opus-5-5", content, stop_reason: n % 2 ? "tool_use" : "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } };
    return new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
  };
  return { client: new Anthropic({ apiKey: "test", fetch: fetch as never }), bodies, headers };
}

const turns: ConsoleTurn[] = [];
const ctx = { store: { listVendors: async () => [], saveConsoleTurn: async (t: ConsoleTurn) => { turns.push(t); } }, runner: {}, casesDir: "/tmp" } as never;

test("console history holds each reply once, in order, across turns", async () => {
  const { client, bodies, headers } = fakeClient();
  const t1 = await chatTurn(ctx, [{ role: "user", content: "list the vendors" }], client);
  assert.deepEqual(t1.messages.map((m) => m.role), ["user", "assistant", "user", "assistant"]);
  assert.equal(t1.reply, "reply 2");

  const t2 = await chatTurn(ctx, [...t1.messages, { role: "user", content: "again" }], client);
  assert.deepEqual(t2.messages.map((m) => m.role), ["user", "assistant", "user", "assistant", "user", "assistant", "user", "assistant"]);
  // The first turn's assistant messages come back byte for byte, signatures included.
  assert.deepEqual(t2.messages.slice(0, 4), t1.messages);
  const sigs = t2.messages.flatMap((m) => (Array.isArray(m.content) ? m.content : [])).filter((b: any) => b.type === "thinking").map((b: any) => b.signature);
  assert.deepEqual(sigs, ["sig1", "sig2", "sig3", "sig4"]);

  // Mismatched thinking blocks are dropped rather than failing the request.
  assert.deepEqual(bodies[0].thinking, { type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } });
  assert.match(headers[0].get("anthropic-beta") ?? "", /thinking-binding-controls-2026-08-01/);
});

test("console requests are cached, and each message's cost is recorded over all its requests", async () => {
  turns.length = 0;
  const { client, bodies } = fakeClient();
  await chatTurn(ctx, [{ role: "user", content: "list the vendors" }], client);
  assert.deepEqual(bodies.map((b) => b.cache_control), [{ type: "ephemeral" }, { type: "ephemeral" }]);
  assert.equal(turns.length, 1);
  assert.equal(turns[0].requests, 2);
  // Two requests of 1 input and 1 output token at $4 and $20 per million.
  assert.ok(Math.abs(turns[0].usd - 48e-6) < 1e-9);
  const report = summarizeConsoleCosts(turns);
  assert.equal(report.messages, 1);
  assert.equal(report.totalUsd, 0.000048);
});

test("a cost that can't be recorded doesn't lose the reply, and a failed turn still records what was billed", async () => {
  const broken = { store: { listVendors: async () => [], saveConsoleTurn: async () => { throw new Error("db down"); } }, runner: {}, casesDir: "/tmp" } as never;
  const error = console.error;
  console.error = () => undefined;
  try {
    assert.equal((await chatTurn(broken, [{ role: "user", content: "hi" }], fakeClient().client)).reply, "reply 2");
  } finally { console.error = error; }

  turns.length = 0;
  const ok = fakeClient();
  let calls = 0;
  const client = new Anthropic({ apiKey: "test", maxRetries: 0, fetch: (async (url: unknown, init: RequestInit) => {
    if (++calls === 2) return new Response(JSON.stringify({ type: "error", error: { type: "api_error", message: "down" } }), { status: 500 });
    return (ok.client as any).fetch(url, init);
  }) as never });
  await assert.rejects(chatTurn(ctx, [{ role: "user", content: "hi" }], client));
  assert.equal(turns[0].requests, 1);
});

/** One streamed reply from a fake API. */
const sse = (stop: string, text: string) => {
  const ev = (e: Record<string, unknown>) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`;
  return new Response([
    ev({ type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, cache_creation_input_tokens: 1000, cache_read_input_tokens: 5000, output_tokens: 1 } } }),
    ev({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }),
    ev({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } }),
    ev({ type: "content_block_stop", index: 0 }),
    ev({ type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 20 } }),
    ev({ type: "message_stop" }),
  ].join(""), { headers: { "content-type": "text/event-stream" } });
};

test("runs under test are cached on every request, with nothing else about the request changed", async () => {
  const bodies: Record<string, any>[] = [];
  const client = new Anthropic({ apiKey: "test", fetch: (async (_u: unknown, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body)));
    return bodies.length === 1 ? sse("pause_turn", "reading") : sse("end_turn", "done");
  }) as never });
  const lane = createClaudeApiLane({ client });
  const result = await lane.run({ system: "", userPrompt: "What should we use?", tools: [] });
  assert.equal(result.finalText, "done");
  assert.equal(result.usage.cache_read_input_tokens, 10_000);
  assert.equal(bodies.length, 2);
  for (const b of bodies) {
    const { cache_control, messages, ...rest } = b;
    assert.deepEqual(cache_control, { type: "ephemeral" });
    // The frozen baseline's request, plus display: "summarized", which only makes the reasoning readable
    // (docs/decisions/2026-12-27-save-reasoning-summaries.md). Changing anything else needs a new baseline.
    assert.deepEqual(rest, {
      model: "claude-opus-5-5", max_tokens: 64000, stream: true, thinking: { type: "adaptive", display: "summarized" }, output_config: { effort: "high" },
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 20 }, { type: "web_fetch_20260318", name: "web_fetch", max_uses: 20 }],
    });
    assert.deepEqual(messages[0], { role: "user", content: "What should we use?" });
  }
  // The logged settings are unchanged, so old and new runs stay in the same group.
  assert.deepEqual(Object.keys(lane.config.settings), ["effort", "maxTokens", "maxContinuations", "tools"]);
});

test("a history saved with a repeated reply is repaired before replay", () => {
  const a = { role: "assistant" as const, content: [{ type: "text" as const, text: "hi" }] };
  const fixed = repairHistory([{ role: "user", content: "q" }, a, a, { role: "user", content: "q2" }]);
  assert.deepEqual(fixed.map((m) => m.role), ["user", "assistant", "user"]);
});

test("show_case lists variants with their text, fills {outcome}, reads files, and stays inside the cases folder", async () => {
  const { consoleTools } = await import("../src/console/tools.ts");
  const casesDir = new URL("../cases", import.meta.url).pathname;
  const tool = consoleTools({ store: {} as never, runner: {} as never, casesDir }).find((t) => t.name === "show_case")!;
  const run = (input: Record<string, unknown>) => (tool as any).run(input) as Promise<string>;

  const listing = JSON.parse(await run({ case: "outdoor-gear-search/v1" }));
  assert.ok(listing.files.includes("outcome.md"));
  assert.ok(listing.variants["stage 1"].some((v: any) => v.id === "s1-short" && v.prompt.length > 50));

  const s1case = JSON.parse(await run({ case: "outdoor-gear-search/v1", variant_id: "s1-case" }));
  assert.ok(!s1case.as_sent.includes("{outcome}"));
  assert.match(s1case.as_sent, /Success measures/);

  assert.match(await run({ case: "outdoor-gear-search/v1", file: "outcome.md" }), /^# Outcome/);
  assert.match(await run({ case: "outdoor-gear-search/v1", file: "../../package.json" }), /^No file/);
  assert.match(await run({ case: "../src" }), /^No case/);
  assert.match(await run({ case: "outdoor-gear-search/v1", variant_id: "nope" }), /^No variant/);
});
