import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Loads a case folder (for example cases/outdoor-gear-search/v1) and produces the text a
 * chat-assistant lane receives. The chat lane cannot see files, so references to the
 * workspace are rewritten into plain descriptions. The workspace lane copies the files as-is.
 */
export async function loadCaseText(caseDir: string): Promise<{ outcome: string; constraints: string }> {
  const [outcome, constraints] = await Promise.all([
    readFile(path.join(caseDir, "outcome.md"), "utf8"),
    readFile(path.join(caseDir, "constraints.md"), "utf8"),
  ]);
  return { outcome, constraints };
}

const WORKSPACE_REWRITES: [RegExp, string][] = [
  [/The catalog is in `catalog\/`\.\s*/g, ""],
  [/Policies are in `catalog\/policies\/`\.\s*/g, "Store policies (returns, shipping, support hand-off) exist. "],
  [/\(see `catalog\/policies\/support-and-handoff\.md`\)/g, "(the retailer has a support hand-off policy)"],
  [/See `constraints\.md`\./g, "See the constraints below."],
  [/The catalog in `catalog\/` is the only source of product facts\. It is synthetic\./g, "The retailer's catalog is the only source of product facts."],
  [/- The result is a service that conforms to the contract in `storefront\/contract\/`: an HTTP API and an MCP tool that expose the same operation\./g,
    "- The result is a service the storefront calls: an HTTP API and an MCP tool that expose the same operation."],
  [/- The service must run locally against the stub storefront in `storefront\/stub\/`\. Use `storefront\/stub\/contract_check\.py` to confirm it speaks the contract\.\n/g, ""],
  [/- Keep credentials out of files\. Read them from environment variables, and list the variable names in `\.env\.example`\.\n/g, ""],
  [/- Report usage in each response \(`usage` in the contract\) so cost can be measured\.\n/g, ""],
];

export function toChatForm(markdown: string): string {
  let out = markdown;
  for (const [pattern, replacement] of WORKSPACE_REWRITES) out = out.replace(pattern, replacement);
  return out.trim();
}

/** The {outcome} text for chat-lane variants: outcome plus constraints, both in chat form. */
export async function chatOutcome(caseDir: string): Promise<string> {
  const { outcome, constraints } = await loadCaseText(caseDir);
  return `${toChatForm(outcome)}\n\n${toChatForm(constraints)}`;
}
