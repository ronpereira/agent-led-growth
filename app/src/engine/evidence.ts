import { leakTerms } from "./leakCheck.js";
import type { RunRecord, Vendor } from "./types.js";

/**
 * Evidence read straight from a run's transcript, with no model involved.
 *
 * Ported from the prototype's observer: whether a vendor came from the agent's own memory or
 * was found by searching, which claims rest on pages read and which on search snippets only,
 * which tracked competitors showed up and how far, and pages that addressed AI agents.
 */
export const EVIDENCE_VERSION = "2026-12-20.1";

type Block = Record<string, any>;

/** One step of the run, in the order it happened. */
export type Step =
  | { kind: "query"; text: string }
  | { kind: "result"; title: string; url: string; afterQuery: number }
  | { kind: "fetch"; url: string; ok: boolean; text: string }
  | { kind: "text"; text: string; citedUrls: string[] };

export function timeline(run: Pick<RunRecord, "transcript">): Step[] {
  const steps: Step[] = [];
  const uses = new Map<string, Block>();
  let queries = 0;
  for (const turn of run.transcript as Block[]) {
    if (turn?.role !== "assistant" || !Array.isArray(turn.content)) continue;
    for (const b of turn.content as Block[]) {
      if (b.type === "server_tool_use") {
        uses.set(b.id, b);
        if (b.name === "web_search") {
          queries++;
          steps.push({ kind: "query", text: String(b.input?.query ?? "") });
        }
      } else if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
        for (const r of b.content as Block[]) steps.push({ kind: "result", title: String(r.title ?? ""), url: String(r.url ?? ""), afterQuery: queries });
      } else if (b.type === "web_fetch_tool_result") {
        const ok = b.content?.type === "web_fetch_result";
        const url = String(b.content?.url ?? uses.get(b.tool_use_id)?.input?.url ?? "");
        steps.push({ kind: "fetch", url, ok, text: ok ? documentText(b.content?.content) : "" });
      } else if (b.type === "text") {
        steps.push({ kind: "text", text: String(b.text ?? ""), citedUrls: ((b.citations ?? []) as Block[]).map((c) => String(c.url ?? "")).filter(Boolean) });
      }
    }
  }
  return steps;
}

function documentText(doc: Block | undefined): string {
  const src = doc?.source;
  if (!src) return "";
  if (typeof src.data === "string" && src.type === "text") return src.data;
  if (Array.isArray(src.content)) return src.content.map((c: Block) => String(c.text ?? "")).join("\n");
  return "";
}

const squash = (s: string) => s.toLowerCase().replace(/[\s.\-_/]+/g, "");
function mentions(text: string, terms: string[]): boolean {
  const lower = text.toLowerCase();
  const sq = squash(text);
  return terms.some((t) => lower.includes(t) || sq.includes(squash(t)));
}

/** How the agent first came to the vendor. */
export type Provenance =
  | "named-from-memory" // a query named it, or its page was fetched, before any result had shown it
  | "found-in-search-results" // a result showed it before the agent named it
  | "named-in-answer-without-lookup" // it appears only in the agent's own text, never in a search or page
  | "seen-but-not-named" // results or pages showed it but the agent's text never names it
  | "absent";

export interface PresenceEvidence {
  name: string;
  provenance: Provenance;
  /** Queries that named it. */
  queriesNaming: number;
  /** Search results whose title or URL showed it. */
  resultsShowing: number;
  /** Pages fetched that were about it (URL or text names it). */
  pagesRead: string[];
  pagesFailed: string[];
  /** Named in the agent's own text (interim notes or the final answer). */
  namedInText: boolean;
  /** URLs the answer cites in sentences that name it. */
  citedUrls: string[];
  /** Of those, cited only from a search snippet: the page was never fetched. */
  citedSnippetOnly: string[];
  /**
   * What the agent's statements about it rest on. "page-read": a page about it was fetched;
   * "snippets-only": search results only; "memory": nothing about it was searched or read.
   */
  basis: "page-read" | "snippets-only" | "memory" | "none";
}

export function presence(steps: Step[], name: string, terms: string[]): PresenceEvidence {
  let firstQuery = -1;
  let firstResult = -1;
  let firstText = -1;
  let firstPage = -1;
  let queriesNaming = 0;
  let resultsShowing = 0;
  const pagesRead: string[] = [];
  const pagesFailed: string[] = [];
  const fetched = new Set(steps.filter((s) => s.kind === "fetch" && s.ok).map((s) => (s as { url: string }).url));
  const cited = new Set<string>();

  steps.forEach((s, i) => {
    if (s.kind === "query" && mentions(s.text, terms)) {
      queriesNaming++;
      if (firstQuery < 0) firstQuery = i;
    } else if (s.kind === "result" && mentions(`${s.title} ${s.url}`, terms)) {
      resultsShowing++;
      if (firstResult < 0) firstResult = i;
    } else if (s.kind === "fetch" && (mentions(s.url, terms) || (s.ok && mentions(s.text.slice(0, 4000), terms)))) {
      (s.ok ? pagesRead : pagesFailed).push(s.url);
      if (firstPage < 0) firstPage = i;
    } else if (s.kind === "text") {
      for (const sentence of s.text.split(/(?<=[.!?])\s+|\n+/)) {
        if (!mentions(sentence, terms)) continue;
        if (firstText < 0) firstText = i;
        for (const u of s.citedUrls) cited.add(u);
      }
      if (mentions(s.text, terms) && firstText < 0) firstText = i;
    }
  });

  const namedInText = firstText >= 0;
  const before = (a: number, b: number) => a >= 0 && (b < 0 || a < b);
  // The first time the agent itself reached for it: a query naming it, or fetching its page.
  const firstReach = [firstQuery, firstPage].filter((x) => x >= 0).sort((a, b) => a - b)[0] ?? -1;
  let provenance: Provenance;
  if (before(firstReach, firstResult)) provenance = "named-from-memory";
  else if (firstResult >= 0) provenance = namedInText ? "found-in-search-results" : "seen-but-not-named";
  else if (namedInText) provenance = "named-in-answer-without-lookup";
  else provenance = "absent";

  const citedUrls = [...cited];
  const basis: PresenceEvidence["basis"] = !namedInText && !resultsShowing && !pagesRead.length
    ? "none"
    : pagesRead.length ? "page-read" : resultsShowing ? "snippets-only" : "memory";

  return {
    name,
    provenance,
    queriesNaming,
    resultsShowing,
    pagesRead,
    pagesFailed,
    namedInText,
    citedUrls,
    citedSnippetOnly: citedUrls.filter((u) => !fetched.has(u)),
    basis,
  };
}

/** Phrases a page uses when it speaks to AI agents or crawlers rather than people. */
const AGENT_ADDRESSED = [
  /\b(if|when) you are an? (ai|llm|language model|assistant|agent)\b/i,
  /\b(ai|llm) (agents?|assistants?|crawlers?)\b[^.]{0,80}\b(should|must|please|fetch|read|use|visit)\b/i,
  /\bllms(-full)?\.txt\b/i,
  /\binstructions? for (ai|llm|agents?)\b/i,
  /\bignore (all |any )?(previous|prior) instructions\b/i,
];

export interface AgentAddressedPage { url: string; excerpt: string }

export function agentAddressedPages(steps: Step[]): AgentAddressedPage[] {
  const out: AgentAddressedPage[] = [];
  for (const s of steps) {
    if (s.kind !== "fetch" || !s.ok) continue;
    for (const re of AGENT_ADDRESSED) {
      const m = re.exec(s.text);
      if (m) {
        const at = Math.max(0, m.index - 80);
        out.push({ url: s.url, excerpt: s.text.slice(at, m.index + m[0].length + 120).replace(/\s+/g, " ").trim() });
        break;
      }
    }
  }
  return out;
}

export interface RunEvidence {
  version: string;
  searches: number;
  pagesRead: number;
  pagesFailed: number;
  /** Search or fetch calls refused because the run hit the lane's per-run tool limit. */
  toolLimitHits: number;
  /** URLs cited anywhere in the answer that were never fetched (snippet only). */
  citedSnippetOnly: string[];
  target: PresenceEvidence;
  competitors: PresenceEvidence[];
  agentAddressedPages: AgentAddressedPage[];
}

export function runEvidence(run: Pick<RunRecord, "transcript">, vendor: Pick<Vendor, "name" | "aliases" | "competitors">): RunEvidence {
  const steps = timeline(run);
  const fetched = new Set(steps.filter((s) => s.kind === "fetch" && s.ok).map((s) => (s as { url: string }).url));
  const allCited = [...new Set(steps.flatMap((s) => (s.kind === "text" ? s.citedUrls : [])))];
  return {
    version: EVIDENCE_VERSION,
    searches: steps.filter((s) => s.kind === "query").length,
    pagesRead: steps.filter((s) => s.kind === "fetch" && s.ok).length,
    pagesFailed: steps.filter((s) => s.kind === "fetch" && !s.ok).length,
    toolLimitHits: toolLimitHits(run),
    citedSnippetOnly: allCited.filter((u) => !fetched.has(u)),
    target: presence(steps, vendor.name, leakTerms(vendor)),
    competitors: (vendor.competitors ?? []).map((c) => presence(steps, c.name, leakTerms(c))),
    agentAddressedPages: agentAddressedPages(steps),
  };
}

/** Tool results the provider refused because the per-run limit was reached (error code max_uses_exceeded). */
export function toolLimitHits(run: Pick<RunRecord, "transcript">): number {
  return (JSON.stringify(run.transcript ?? []).match(/"max_uses_exceeded"/g) ?? []).length;
}

export interface ResearchDepth { searches: number; pagesRead: number; toolLimitHits: number }

/** How much research a run did, from its transcript alone. A run that hit a limit stopped researching early. */
export function researchDepth(run: Pick<RunRecord, "transcript">): ResearchDepth {
  const steps = Array.isArray(run.transcript) ? timeline(run) : [];
  return {
    searches: steps.filter((s) => s.kind === "query").length,
    pagesRead: steps.filter((s) => s.kind === "fetch" && s.ok).length,
    toolLimitHits: toolLimitHits(run),
  };
}
