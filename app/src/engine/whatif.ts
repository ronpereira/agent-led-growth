import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { hashContent } from "./canonical.js";

/**
 * A simulated what-if: our draft of a page, served to the agent in place of the live one, to see
 * whether publishing it would change what agents answer (docs/strategy/demo-scope.md). Nothing is
 * published. The files live outside the case folders, so no lane that copies a case can see them.
 *
 * Each folder under whatif/ is one page for one vendor. A new vendor or draft needs files, not code:
 * page.md is the draft, and whatif.json holds the vendor, where the draft is served, the vendor's
 * published facts for the shared questions (trust-questions.json) and any questions of its own.
 */

/** The reserved experiment factor. Its levels are the two sides of the test and never change the prompt. */
export const WHATIF_FACTOR = "whatif";
export const ARMS = ["without", "with"] as const;
export type Arm = (typeof ARMS)[number];

export interface TrustQuestion {
  id: string;
  ask: string;
  /** What an answer must state to count as answered. */
  answered: string;
  /** What the vendor's public pages say, to check the answer against. */
  facts: string;
}

export interface WhatIf {
  /** The folder name. */
  id: string;
  vendorId: string;
  /** The vendor's domain. A question counts only when it is answered with a link there. */
  vendorSite: string;
  title: string;
  /** Addresses where the draft replaces the live page. Every other address is read live. */
  serveAt: string[];
  questions: TrustQuestion[];
  page: string;
  /** Changes whenever the draft or where it is served changes, so runs on different drafts never mix. */
  pageHash: string;
}

export function loadWhatIf(dir: string, id: string): WhatIf {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error("What-if id must be lowercase letters, digits and hyphens.");
  const { facts, extraQuestions = [], ...meta } = JSON.parse(readFileSync(path.join(dir, id, "whatif.json"), "utf8")) as
    Omit<WhatIf, "page" | "pageHash" | "questions"> & { facts: Record<string, string>; extraQuestions?: TrustQuestion[] };
  if (meta.id !== id) throw new Error(`What-if ${id}: whatif.json gives the id ${meta.id}. It must match the folder name.`);
  const shared = JSON.parse(readFileSync(path.join(dir, "trust-questions.json"), "utf8")) as Omit<TrustQuestion, "facts">[];
  const missing = shared.filter((q) => !facts?.[q.id]?.trim()).map((q) => q.id);
  if (missing.length) throw new Error(`What-if ${id} has no facts for: ${missing.join(", ")}. If the vendor publishes nothing, say so there.`);
  const questions = [...shared.map((q) => ({ ...q, facts: facts[q.id] })), ...extraQuestions];
  const unknown = Object.keys(facts).filter((k) => !shared.some((q) => q.id === k));
  if (unknown.length) throw new Error(`What-if ${id} has facts for questions that don't exist: ${unknown.join(", ")}.`);
  if (new Set(questions.map((q) => q.id)).size !== questions.length) throw new Error(`What-if ${id} uses the same question id twice.`);
  const page = readFileSync(path.join(dir, id, "page.md"), "utf8").trim();
  return { ...meta, questions, page, pageHash: hashContent({ page, title: meta.title, serveAt: meta.serveAt }) };
}

/** Every what-if under a folder, by name. */
export function loadWhatIfs(dir: string): WhatIf[] {
  return readdirSync(dir).filter((id) => existsSync(path.join(dir, id, "whatif.json"))).sort().map((id) => loadWhatIf(dir, id));
}

/** The lane that runs a what-if. One lane per page, so the page is always the operator's choice. */
export const whatIfLaneName = (id: string) => `claude-whatif-${id}`;

/** An address without scheme, www., trailing slash, query or fragment, so the same page always matches. */
function pageKey(url: string): string | null {
  try {
    const u = new URL(url);
    return `${u.hostname.toLowerCase().replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "").toLowerCase()}`;
  } catch {
    return null;
  }
}

/** Whether this address is one the draft stands in for. */
export function servesDraft(whatIf: Pick<WhatIf, "serveAt">, url: string): boolean {
  const key = pageKey(url);
  return key !== null && whatIf.serveAt.some((s) => pageKey(s) === key);
}
