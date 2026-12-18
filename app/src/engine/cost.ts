/**
 * Cost of a run, estimated from the token and tool counts the API reports, at list prices.
 *
 * Prices are USD. Token prices are per million tokens; web search is per 1,000 searches;
 * web fetch has no charge beyond the tokens it adds. Source:
 * https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-18).
 * Update this table when prices change; every run stores the price version it was costed at.
 */
export const PRICE_VERSION = "2026-12-18";

interface ModelPrice {
  input: number;
  output: number;
  cacheRead: number;
  /** 5-minute cache writes (1.25x input). */
  cacheWrite: number;
}

const MODEL_PRICES: Record<string, ModelPrice> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};

const WEB_SEARCH_PER_1000 = 10;

export interface CostEstimate {
  usd: number;
  priceVersion: string;
  /** Set when the model has no price in the table; usd is then 0 and should not be trusted. */
  unpriced?: string;
  parts: { input: number; output: number; cacheRead: number; cacheWrite: number; webSearch: number };
}

const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const round = (v: number) => Math.round(v * 1e6) / 1e6;

/** Usage may hold nested server_tool_use counts or the flattened keys the lane writes. */
export function costFromUsage(usage: Record<string, unknown> | null | undefined, model: string): CostEstimate {
  const u = usage ?? {};
  const stu = (u.server_tool_use ?? {}) as Record<string, unknown>;
  const searches = n(stu.web_search_requests) + n(u["server_tool_use.web_search_requests"]);
  const price = MODEL_PRICES[model] ?? Object.entries(MODEL_PRICES).find(([id]) => model.startsWith(id))?.[1];
  const parts = {
    input: price ? (n(u.input_tokens) * price.input) / 1e6 : 0,
    output: price ? (n(u.output_tokens) * price.output) / 1e6 : 0,
    cacheRead: price ? (n(u.cache_read_input_tokens) * price.cacheRead) / 1e6 : 0,
    cacheWrite: price ? (n(u.cache_creation_input_tokens) * price.cacheWrite) / 1e6 : 0,
    webSearch: (searches * WEB_SEARCH_PER_1000) / 1000,
  };
  const usd = Object.values(parts).reduce((a, b) => a + b, 0);
  return {
    usd: round(usd),
    priceVersion: PRICE_VERSION,
    ...(price ? {} : { unpriced: model }),
    parts: {
      input: round(parts.input),
      output: round(parts.output),
      cacheRead: round(parts.cacheRead),
      cacheWrite: round(parts.cacheWrite),
      webSearch: round(parts.webSearch),
    },
  };
}

/** Adds one API response's usage into running totals, keeping nested tool counts as flat keys. */
export function addUsage(totals: Record<string, number>, usage: Record<string, unknown> | null | undefined) {
  for (const [k, v] of Object.entries(usage ?? {})) {
    if (typeof v === "number") totals[k] = (totals[k] ?? 0) + v;
    else if (v && typeof v === "object") {
      for (const [k2, v2] of Object.entries(v as Record<string, unknown>)) {
        if (typeof v2 === "number") totals[`${k}.${k2}`] = (totals[`${k}.${k2}`] ?? 0) + v2;
      }
    }
  }
  return totals;
}

export interface CostStats { runs: number; totalUsd: number; meanUsd: number; minUsd: number; maxUsd: number }

export function costStats(values: number[]): CostStats {
  if (!values.length) return { runs: 0, totalUsd: 0, meanUsd: 0, minUsd: 0, maxUsd: 0 };
  const total = values.reduce((a, b) => a + b, 0);
  return { runs: values.length, totalUsd: round(total), meanUsd: round(total / values.length), minUsd: round(Math.min(...values)), maxUsd: round(Math.max(...values)) };
}
