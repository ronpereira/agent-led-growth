import { test } from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { chatTurn, repairHistory } from "../src/console/chat.ts";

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

const ctx = { store: { listVendors: async () => [] }, runner: {}, casesDir: "/tmp" } as never;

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
