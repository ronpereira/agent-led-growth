import { documentText } from "./evidence.js";
import { runDetails } from "./runDetails.js";
import type { RunRecord } from "./types.js";

/** A URL's host without a leading www., or null if it doesn't parse. */
export function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * The site a host belongs to, for grouping: the last two labels (docs.algolia.com -> algolia.com),
 * or three when the last two look like a country second level (shop.example.co.uk -> example.co.uk).
 * A heuristic, not the public suffix list.
 */
export function siteOf(host: string): string {
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  const [sld, tld] = parts.slice(-2);
  const take = tld.length === 2 && sld.length <= 3 ? 3 : 2;
  return parts.slice(-take).join(".");
}

/** True when the host is the domain or one of its subdomains. */
export const onDomain = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

interface UrlTally {
  url: string;
  reads: number;
  failed: number;
  runs: number;
  /** Failed fetches by error code. url_not_in_prior_context means the AI provider's fetch tool refused the address; the page was never requested. */
  failedBy?: Record<string, number>;
}
export interface DomainTally {
  domain: string;
  /** Runs that read at least one page on the domain. */
  runsRead: number;
  /** Runs that tried a page on the domain, read or failed. */
  runsTried: number;
  reads: number;
  failed: number;
  urls: UrlTally[];
  /** Only when a single domain is asked for: the runs that read a page there, with what they read. */
  runList?: { runId: string; variant: string; read: string[]; failed: string[] }[];
}

/**
 * Tallies the pages a set of runs fetched, by site. With a domain, only that domain (and its
 * subdomains) is counted, and the runs are listed. Read from the transcripts; no model, no cost.
 */
export function pageReadsByDomain(runs: RunRecord[], opts: { domain?: string; topUrls?: number } = {}) {
  const domain = opts.domain?.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  const byDomain = new Map<string, DomainTally & { urlMap: Map<string, UrlTally & { runIds: Set<string> }>; tried: Set<string>; read: Set<string> }>();
  const runList = new Map<string, { runId: string; variant: string; read: string[]; failed: string[] }>();
  let runsWithAnyRead = 0;
  let totalReads = 0;
  let totalFailed = 0;

  for (const run of runs) {
    const { fetches } = runDetails(run);
    if (fetches.some((f) => f.ok)) runsWithAnyRead++;
    for (const f of fetches) {
      if (f.ok) totalReads++;
      else totalFailed++;
      const host = hostOf(f.url);
      if (!host) continue;
      if (domain && !onDomain(host, domain)) continue;
      const key = domain ?? siteOf(host);
      let d = byDomain.get(key);
      if (!d) {
        d = { domain: key, runsRead: 0, runsTried: 0, reads: 0, failed: 0, urls: [], urlMap: new Map(), tried: new Set(), read: new Set() };
        byDomain.set(key, d);
      }
      d.tried.add(run.id);
      let u = d.urlMap.get(f.url);
      if (!u) {
        u = { url: f.url, reads: 0, failed: 0, runs: 0, runIds: new Set() };
        d.urlMap.set(f.url, u);
      }
      u.runIds.add(run.id);
      if (f.ok) { d.reads++; u.reads++; d.read.add(run.id); }
      else {
        d.failed++;
        u.failed++;
        const code = f.error ?? "error";
        u.failedBy = { ...u.failedBy, [code]: (u.failedBy?.[code] ?? 0) + 1 };
      }
      if (domain) {
        const entry = runList.get(run.id) ?? { runId: run.id, variant: run.variantId, read: [], failed: [] };
        (f.ok ? entry.read : entry.failed).push(f.url);
        runList.set(run.id, entry);
      }
    }
  }

  const domains: DomainTally[] = [...byDomain.values()]
    .map(({ urlMap, tried, read, ...d }) => {
      const urls = [...urlMap.values()]
        .map(({ runIds, ...u }) => ({ ...u, runs: runIds.size }))
        .sort((a, b) => b.reads - a.reads || b.runs - a.runs || a.url.localeCompare(b.url));
      return {
        ...d,
        runsRead: read.size,
        runsTried: tried.size,
        urls: domain || opts.topUrls === undefined ? urls : urls.slice(0, opts.topUrls),
        ...(domain ? { runList: [...runList.values()] } : {}),
        ...(!domain && opts.topUrls !== undefined && urls.length > opts.topUrls ? { moreUrls: urls.length - opts.topUrls } : {}),
      };
    })
    .sort((a, b) => b.runsRead - a.runsRead || b.reads - a.reads || a.domain.localeCompare(b.domain));

  return {
    runs: runs.length,
    runsWithAnyPageRead: runsWithAnyRead,
    pagesRead: totalReads,
    pagesFailed: totalFailed,
    ...(domain
      ? { domain, runsThatReadDomain: domains[0]?.runsRead ?? 0, runsThatTriedDomain: domains[0]?.runsTried ?? 0 }
      : {}),
    domains,
  };
}

/**
 * One file for checking by hand what the agents received: every fetch whose address contains one of
 * `match`, with the page text that came back, and each run's answer. A fetch that worked can still
 * return a page with little or no text. Read from the transcripts; no model, no cost.
 */
export function pageTextExport(batchId: string, runs: RunRecord[], match: string[]) {
  const wanted = match.map((m) => m.toLowerCase());
  return {
    batchId,
    match,
    runs: runs.map((run) => {
      const asked = new Map<string, string>();
      const pages: { asked: string; url: string; ok: boolean; error?: string; chars: number; text: string }[] = [];
      for (const turn of run.transcript as any[]) {
        if (turn?.role !== "assistant" || !Array.isArray(turn.content)) continue;
        for (const b of turn.content) {
          if (b.type === "server_tool_use" && b.name === "web_fetch") asked.set(b.id, String(b.input?.url ?? ""));
          if (b.type !== "web_fetch_tool_result") continue;
          const ok = b.content?.type === "web_fetch_result";
          const from = asked.get(b.tool_use_id) ?? "";
          const url = String(b.content?.url ?? from);
          if (!wanted.some((m) => url.toLowerCase().includes(m) || from.toLowerCase().includes(m))) continue;
          const text = ok ? documentText(b.content?.content) : "";
          pages.push({ asked: from, url, ok, ...(ok ? {} : { error: String(b.content?.error_code ?? "no result returned") }), chars: text.length, text });
        }
      }
      return { runId: run.id, variant: run.variantId, status: run.status, pages, answer: run.finalText };
    }),
  };
}
