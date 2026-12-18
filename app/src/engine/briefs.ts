import { hashContent } from "./canonical.js";
import type { Brief, BriefContent } from "./types.js";

/** Freezes brief content: the hash is computed over everything the runs will depend on. */
export function makeBrief(content: BriefContent, now = new Date()): Brief {
  if (content.variants.length === 0) throw new Error("A brief needs at least one prompt variant.");
  const ids = new Set(content.variants.map((v) => v.id));
  if (ids.size !== content.variants.length) throw new Error("Variant ids must be unique.");
  if (content.stage === 2 && !(content.alternatives && content.alternatives.length > 0)) {
    throw new Error("A stage 2 brief needs alternatives for the shortlist.");
  }
  // operatorNotes is excluded from the hash: it is never sent to an agent.
  const { operatorNotes: _notes, ...hashed } = content;
  return { ...content, hash: hashContent(hashed), registeredAt: now.toISOString() };
}
