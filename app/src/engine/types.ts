/**
 * Core types for the three-stage assessment.
 *
 * Stage 1 (selection): blind. The vendor is never named anywhere in the run input.
 * Stage 2 (comparison): the vendor appears on a shortlist next to the alternatives, no preference stated.
 * Stage 3 (build path): the vendor is named; the agent produces a detailed POC plan, not a build.
 */

export type Stage = 1 | 2 | 3;

export const STAGE_BLINDNESS: Record<Stage, "blind" | "partly_blind" | "non_blind"> = {
  1: "blind",
  2: "partly_blind",
  3: "non_blind",
};

export type Dimension = "interoperability" | "distribution" | "trust";

/** A competitor tracked when scoring (candidate-set presence). Never sent to an agent. */
export interface Competitor {
  name: string;
  aliases: string[];
  /** Tier from the candidate set, for example 1 = analyst-recognized, 2 = developer-led, 3 = platform-native. */
  tier?: number;
  /** Procurement tag from the candidate set, as of its lock date (self-serve, sales-led, platform-bound). */
  procurement?: string;
}

/** A vendor under assessment. Names and aliases drive the leak check. */
export interface Vendor {
  /** Name of the candidate set the competitor list came from, if any. */
  candidateSet?: string;
  id: string;
  name: string;
  /** Other strings that would identify the vendor: domains, product names, tickers, misspellings. */
  aliases: string[];
  category: string;
  /**
   * Competitors to track in every run (candidate-set presence). Used only when scoring;
   * never sent to an agent.
   */
  competitors?: Competitor[];
  createdAt: string;
}

/** One way of asking the same question. Variants are fixed when the brief is registered. */
export interface PromptVariant {
  id: string;
  /** Text sent as the user turn. For stage 1 it must never name the vendor. */
  prompt: string;
  /** For variants generated from an experiment: the level of each factor in this cell. */
  factors?: Record<string, string>;
}

/** What a brief records about the experiment it was generated from (hashed with the brief). */
export interface ExperimentMeta {
  id: string;
  /** Hash of the experiment file's content, so a changed snippet always means a new brief. */
  hash: string;
  design: "one-at-a-time" | "full";
  /** Factor id to its baseline level id. */
  baseline: Record<string, string>;
}

/**
 * The content of a brief. Once registered, a brief version is immutable and identified by
 * the SHA-256 of its canonical JSON, so every run can be traced to exactly what was asked.
 */
export interface BriefContent {
  vendorId: string;
  stage: Stage;
  title: string;
  /** The outcome the buyer wants, constraints and success measures, written as a buyer would. */
  outcome: string;
  variants: PromptVariant[];
  /** Stage 2 only: alternatives placed on the shortlist next to the vendor. */
  alternatives?: string[];
  /** Notes for the operator. Never sent to the agent. */
  operatorNotes?: string;
  /** Set when the variants were generated from an experiment file. */
  experiment?: ExperimentMeta;
}

export interface Brief extends BriefContent {
  hash: string;
  registeredAt: string;
}

/** Settings that are part of the experiment and therefore logged with every run. */
export interface LaneConfig {
  lane: string;
  model: string;
  /** Free-form settings the lane uses (effort, tool limits). Logged verbatim. */
  settings: Record<string, unknown>;
}

/** Exactly what the agent receives. Built fresh for every run; nothing carries over. */
export interface RunInput {
  system: string;
  userPrompt: string;
  /** Tool configuration as sent to the lane, logged so a re-run can replay it. */
  tools: unknown[];
  /** Stage 2: the order the shortlist was shown in (randomized per run). */
  shortlistOrder?: string[];
  /** With-and-without experiments only: which side this run is on. Logged and read by the lane; never sent to the agent. */
  simulated?: { arm: import("./whatif.js").Arm };
}

export interface LeakCheckResult {
  passed: boolean;
  hits: { term: string; field: string; excerpt: string }[];
  checkedTerms: string[];
}

export type RunStatus =
  | "queued"
  | "running"
  | "completed"
  | "rejected_leak"
  | "stopped_needs_person"
  | "refused"
  | "error"
  /** Never sent: the batch's budget was spent before this run's turn came. */
  | "skipped_budget";

/**
 * Why a run was started. Prospecting runs are a small, cheap first look at a vendor;
 * full runs are the repeated runs a readout is built on. Costs are reported separately.
 */
export type RunPurpose = "prospecting" | "full";

export interface RunRecord {
  id: string;
  /** Missing on runs recorded before purposes existed. */
  purpose?: RunPurpose;
  vendorId: string;
  briefHash: string;
  stage: Stage;
  blindness: (typeof STAGE_BLINDNESS)[Stage];
  variantId: string;
  repeatIndex: number;
  /** The batch this run was started in. */
  batchId?: string;
  /** Experiment runs: the factor levels of the run's cell, copied from the variant. */
  factors?: Record<string, string>;
  lane: LaneConfig;
  status: RunStatus;
  input: RunInput;
  leakCheck: LeakCheckResult | null;
  /** Final text answer from the agent. */
  finalText: string | null;
  /** Full transcript as returned by the lane (all content blocks, every turn). */
  transcript: unknown[];
  /** Model id the provider reports actually served the run. */
  servedModel: string | null;
  stopReason: string | null;
  usage: Record<string, unknown> | null;
  /** Estimated cost of the run at list prices (see engine/cost.ts). */
  cost?: import("./cost.js").CostEstimate | null;
  error: string | null;
  /** Cut off by a restart: what it probably cost before it stopped. An estimate, so it is kept out of `cost`. */
  lostCostUsd?: number;
  /** The run cut off by a restart that this one was started to replace. */
  replaces?: string;
  queuedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
}

/** What a lane returns for one run. */
export interface LaneResult {
  finalText: string;
  transcript: unknown[];
  servedModel: string;
  stopReason: string;
  usage: Record<string, unknown>;
}

export interface Lane {
  config: LaneConfig;
  /** Serves our draft in place of a live page. Runs only with-and-without experiments, and they run only here. Refused for any other vendor. */
  whatIf?: { id: string; vendorId: string };
  /** What the lane is, in plain words, for the operator. */
  description?: string;
  /** Other names the operator may use for this lane, such as "chat". */
  aliases?: string[];
  /** Must use a fresh context on every call: no memory, no prior messages, no shared state. */
  run(input: RunInput): Promise<LaneResult>;
  /** The tool definitions this lane sends, so they can be leak-checked and logged before the run. */
  toolsForLog(): unknown[];
}
