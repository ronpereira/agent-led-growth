import type { LeakCheckResult, RunInput, Vendor } from "./types.js";

/**
 * Searches every string the agent will receive for the vendor's name and aliases.
 *
 * Matching is case-insensitive and also runs on a "squashed" form with spaces, dots,
 * hyphens and underscores removed, so "Algo-lia", "algolia.com" and "AlgoliaSearch"
 * are caught. A stage 1 run does not start unless this passes.
 */
export function leakTerms(vendor: Pick<Vendor, "name" | "aliases">): string[] {
  const terms = [vendor.name, ...vendor.aliases]
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);
  return [...new Set(terms.map((t) => t.toLowerCase()))];
}

function squash(text: string): string {
  return text.toLowerCase().replace(/[\s.\-_/]+/g, "");
}

function collectStrings(value: unknown, path: string, out: { field: string; text: string }[]): void {
  if (typeof value === "string") {
    out.push({ field: path, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      // Keys can leak too (for example a tool named after the vendor).
      out.push({ field: `${path}.<key>`, text: k });
      collectStrings(v, `${path}.${k}`, out);
    }
  }
}

export function checkForLeaks(
  input: RunInput,
  vendor: Pick<Vendor, "name" | "aliases">,
  extra: Record<string, unknown> = {},
): LeakCheckResult {
  const terms = leakTerms(vendor);
  const strings: { field: string; text: string }[] = [];
  collectStrings(input, "input", strings);
  collectStrings(extra, "extra", strings);

  const hits: LeakCheckResult["hits"] = [];
  for (const { field, text } of strings) {
    const lower = text.toLowerCase();
    const squashed = squash(text);
    for (const term of terms) {
      const termSquashed = squash(term);
      const at = lower.indexOf(term);
      if (at >= 0 || (termSquashed.length >= 4 && squashed.includes(termSquashed))) {
        const start = Math.max(0, at - 30);
        const excerpt = at >= 0 ? text.slice(start, at + term.length + 30) : text.slice(0, 80);
        hits.push({ term, field, excerpt });
      }
    }
  }
  return { passed: hits.length === 0, hits, checkedTerms: terms };
}
