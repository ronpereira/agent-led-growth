import type { RunEvidence, PresenceEvidence } from "./evidence.js";
import type { RunRecord } from "./types.js";

type Block = Record<string, any>;

/** One thing the agent did, in the order it happened. */
export type RunStep =
  | { kind: "reasoning"; text: string }
  | { kind: "note"; text: string }
  | { kind: "code"; error?: string }
  | { kind: "search"; query: string; results: number; error?: string }
  | { kind: "fetch"; url: string; ok: boolean; error?: string }
  | { kind: "answer" };

export interface RunDetails {
  id: string;
  stage: number;
  variantId: string;
  purpose: string;
  status: string;
  model: string | null;
  cost: number | null;
  /** Set on runs of a simulated what-if: whether our draft page was served. */
  simulated?: "with" | "without";
  /** The exact message the agent received. */
  prompt: string;
  /** What the agent did from the prompt to the answer, in order. */
  steps: RunStep[];
  /** Whether the transcript holds a summary of the model's reasoning (older runs have none). */
  hasReasoning: boolean;
  /** Every web search, in order, with the results it returned (title and URL). */
  searches: { query: string; via: string; results: { title: string; url: string }[]; error?: string }[];
  /** Every page fetch, in order, and whether it worked. */
  fetches: { url: string; via: string; ok: boolean; error?: string }[];
  /** Other server tool calls (for example code the agent ran to filter results). */
  otherToolCalls: { name: string; input: string; error?: string }[];
  /** URLs the final answer cites, with how often. */
  citedSources: { url: string; title: string | null; times: number }[];
  /** Text the agent wrote between tool calls, in order (its working notes, as returned). */
  interimText: string[];
  finalText: string | null;
}

const callerOf = (b: Block) => (b.caller?.type && b.caller.type !== "direct" ? String(b.caller.type) : "direct");

/**
 * The run in order: reasoning summaries, notes, searches, page reads and scripts. Text after the
 * last tool call is the answer itself. Searches and reads made from a script follow that script.
 */
function runSteps(blocks: Block[], codeErrors: Map<string, string>): RunStep[] {
  const results = new Map<string, Block>();
  for (const b of blocks) if (b.tool_use_id) results.set(b.tool_use_id, b);
  const steps: RunStep[] = [];
  let text = "";
  const flush = (kind: "note" | "answer") => {
    if (text.trim()) steps.push(kind === "note" ? { kind, text: text.trim() } : { kind });
    text = "";
  };
  for (const b of blocks) {
    if (b.type === "text") {
      text += String(b.text ?? "");
    } else if (b.type === "thinking") {
      if (!String(b.thinking ?? "").trim()) continue;
      flush("note");
      steps.push({ kind: "reasoning", text: String(b.thinking).trim() });
    } else if (b.type === "server_tool_use") {
      flush("note");
      const content = results.get(b.id)?.content;
      if (b.name === "web_search") {
        const ok = Array.isArray(content);
        steps.push({ kind: "search", query: String(b.input?.query ?? ""), results: ok ? content.length : 0, ...(ok ? {} : { error: String(content?.error_code ?? "no result returned") }) });
      } else if (b.name === "web_fetch") {
        const ok = content?.type === "web_fetch_result";
        steps.push({ kind: "fetch", url: String(content?.url ?? b.input?.url ?? ""), ok, ...(ok ? {} : { error: String(content?.error_code ?? "no result returned") }) });
      } else {
        steps.push({ kind: "code", ...(codeErrors.has(b.id) ? { error: codeErrors.get(b.id) } : {}) });
      }
    }
  }
  flush("answer");
  return steps;
}

/** Fetch errors that need explaining: the page itself was never requested, or could not be reached. */
const FETCH_ERRORS: Record<string, string> = {
  url_not_in_prior_context: "not attempted: the fetch tool only opens addresses already seen in the prompt, a search result or a page, so this says nothing about the page",
  url_not_accessible: "the page could not be reached",
  max_uses_exceeded: "the run had used all its page reads",
};

function stepLine(s: RunStep): string {
  const oneLine = (t: string) => t.replace(/\s+/g, " ");
  switch (s.kind) {
    case "reasoning": return `Thought (summary): ${oneLine(s.text)}`;
    case "note": return `Said: ${oneLine(s.text)}`;
    case "code": return `Ran a script${s.error ? `, which failed: ${oneLine(s.error).slice(-200)}` : ""}`;
    case "search": return `Searched: "${s.query}" (${s.error ? `failed: ${s.error}` : `${s.results} results`})`;
    case "fetch": return s.ok ? `Read: ${s.url}` : `Could not read: ${s.url} (${s.error}${FETCH_ERRORS[s.error ?? ""] ? `; ${FETCH_ERRORS[s.error!]}` : ""})`;
    case "answer": return "Wrote the answer (in full below)";
  }
}

/** Reads a run's transcript into what it searched, fetched, cited and answered. */
export function runDetails(run: RunRecord): RunDetails {
  const blocks: Block[] = [];
  for (const turn of run.transcript as Block[]) {
    if (turn?.role === "assistant" && Array.isArray(turn.content)) blocks.push(...turn.content);
  }
  const uses = new Map<string, Block>();
  // A failed code run's error output: the only place a search refused inside code shows up.
  const codeErrors = new Map<string, string>();
  for (const b of blocks) {
    if (!String(b.type).endsWith("code_execution_tool_result")) continue;
    const error = b.content?.error_code ?? (b.content?.return_code ? b.content.stderr || `exit code ${b.content.return_code}` : null);
    if (error) codeErrors.set(b.tool_use_id, String(error).trim().slice(-1000));
  }
  for (const b of blocks) if (b.type === "server_tool_use") uses.set(b.id, b);

  const searches: RunDetails["searches"] = [];
  const fetches: RunDetails["fetches"] = [];
  const otherToolCalls: RunDetails["otherToolCalls"] = [];
  const cited = new Map<string, { url: string; title: string | null; times: number }>();
  const textBlocks: string[] = [];

  for (const b of blocks) {
    if (b.type === "server_tool_use" && b.name !== "web_search" && b.name !== "web_fetch") {
      otherToolCalls.push({ name: String(b.name), input: JSON.stringify(b.input).slice(0, 2000), ...(codeErrors.has(b.id) ? { error: codeErrors.get(b.id) } : {}) });
    } else if (b.type === "web_search_tool_result") {
      const use = uses.get(b.tool_use_id);
      const entry = { query: String(use?.input?.query ?? ""), via: use ? callerOf(use) : "direct", results: [] as { title: string; url: string }[] } as RunDetails["searches"][number];
      if (Array.isArray(b.content)) entry.results = b.content.map((r: Block) => ({ title: String(r.title ?? ""), url: String(r.url ?? "") }));
      else entry.error = String(b.content?.error_code ?? "error");
      searches.push(entry);
    } else if (b.type === "web_fetch_tool_result") {
      const use = uses.get(b.tool_use_id);
      const ok = b.content?.type === "web_fetch_result";
      fetches.push({ url: String(b.content?.url ?? use?.input?.url ?? ""), via: use ? callerOf(use) : "direct", ok, ...(ok ? {} : { error: String(b.content?.error_code ?? "error") }) });
    } else if (b.type === "text") {
      textBlocks.push(String(b.text ?? ""));
      for (const c of (b.citations ?? []) as Block[]) {
        if (!c.url) continue;
        const prev = cited.get(c.url) ?? { url: String(c.url), title: c.title ?? null, times: 0 };
        prev.times++;
        cited.set(c.url, prev);
      }
    }
  }
  // Searches whose result block never arrived (for example a stopped run) still count as asked.
  for (const u of uses.values()) {
    if (u.name === "web_search" && !blocks.some((b) => b.type === "web_search_tool_result" && b.tool_use_id === u.id)) {
      searches.push({ query: String(u.input?.query ?? ""), via: callerOf(u), results: [], error: "no result returned" });
    }
  }

  const final = (run.finalText ?? "").trim();
  const steps = runSteps(blocks, codeErrors);
  return {
    id: run.id,
    stage: run.stage,
    variantId: run.variantId,
    purpose: run.purpose ?? "unlabeled",
    status: run.status,
    model: run.servedModel,
    cost: run.cost?.usd ?? null,
    ...(run.input.simulated ? { simulated: run.input.simulated.arm } : {}),
    prompt: run.input.userPrompt,
    steps,
    hasReasoning: steps.some((s) => s.kind === "reasoning"),
    searches,
    fetches,
    otherToolCalls,
    citedSources: [...cited.values()].sort((a, b) => b.times - a.times),
    interimText: textBlocks.map((t) => t.trim()).filter((t) => t && !final.includes(t)),
    finalText: run.finalText,
  };
}

/** A plain-text report of a run, for reading in the console or a browser. */
const presenceLine = (p: PresenceEvidence) =>
  `- ${p.name}: ${p.provenance}; statements rest on ${p.basis}; ${p.queriesNaming} queries named it, ${p.resultsShowing} results showed it, ${p.pagesRead.length} pages read` +
  (p.pagesFailed.length ? `, ${p.pagesFailed.length} failed` : "") +
  (p.citedSnippetOnly.length ? `; cited from snippets only: ${p.citedSnippetOnly.join(", ")}` : "");

export function runDetailsText(d: RunDetails, evidence?: RunEvidence): string {
  const lines: string[] = [];
  lines.push(`Run ${d.id}`, `Stage ${d.stage}, variant ${d.variantId}, ${d.purpose}, ${d.status}, model ${d.model ?? "unknown"}, cost ${d.cost == null ? "unknown" : `$${d.cost.toFixed(2)}`}`, "");
  if (evidence) {
    lines.push("EVIDENCE (read from the transcript, no model)", presenceLine(evidence.target));
    for (const c of evidence.competitors) lines.push(presenceLine(c));
    if (evidence.citedSnippetOnly.length) lines.push(`- ${evidence.citedSnippetOnly.length} cited URLs were never fetched (search snippet only)`);
    if (evidence.reachedToolLimit) lines.push(`- Reached the lane's limit on searches or fetches (${evidence.toolLimitHits} visible refusals)`);
    for (const a of evidence.agentAddressedPages) lines.push(`- Page addresses AI agents: ${a.url} | "${a.excerpt}"`);
    lines.push("");
  }
  if (d.simulated) lines.push(d.simulated === "with" ? "SIMULATED: our draft page replaced the vendor's live page in this run. The agent was not told." : "SIMULATED TEST, comparison side: this run got the vendor's live page.", "");
  lines.push("PROMPT SENT", d.prompt, "");
  lines.push(`WHAT THE AGENT DID, IN ORDER (${d.steps.length} steps)`);
  if (!d.hasReasoning) lines.push("The model's reasoning was not saved for this run. What it said, searched and read is below, in order.");
  d.steps.forEach((s, i) => lines.push(`${i + 1}. ${stepLine(s)}`));
  lines.push("");
  lines.push(`WEB SEARCHES (${d.searches.length})`);
  d.searches.forEach((s, i) => {
    lines.push(`${i + 1}. "${s.query}"${s.via !== "direct" ? ` (via ${s.via})` : ""}${s.error ? ` [${s.error}]` : ""}`);
    for (const r of s.results) lines.push(`   - ${r.title} | ${r.url}`);
  });
  lines.push("", `PAGES FETCHED (${d.fetches.length})`);
  d.fetches.forEach((f, i) => lines.push(`${i + 1}. ${f.ok ? "read" : `failed (${f.error})`} | ${f.url}`));
  if (d.otherToolCalls.length) {
    lines.push("", `OTHER TOOL CALLS (${d.otherToolCalls.length})`);
    d.otherToolCalls.forEach((c, i) => lines.push(`${i + 1}. ${c.name}: ${c.input}${c.error ? `\n   failed: ${c.error}` : ""}`));
  }
  lines.push("", `SOURCES CITED IN THE ANSWER (${d.citedSources.length})`);
  d.citedSources.forEach((c) => lines.push(`- ${c.times}x ${c.title ?? ""} | ${c.url}`));
  if (d.interimText.length) lines.push("", "NOTES BETWEEN TOOL CALLS", ...d.interimText.map((t) => `- ${t}`));
  lines.push("", "FULL ANSWER", d.finalText ?? "(none)");
  return lines.join("\n");
}
