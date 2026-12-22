import type { Brief, RunRecord, Vendor } from "../engine/types.js";

export interface RunScore {
  runId: string;
  scorer: { model: string; rubricVersion: string; cost?: import("../engine/cost.js").CostEstimate };
  score: Record<string, unknown>;
  scoredAt: string;
}

/** What one operator message to the console cost, over every API request it took. */
export interface ConsoleTurn {
  id: string;
  at: string;
  requests: number;
  /** Estimated at list prices (engine/cost.ts). */
  usd: number;
  /** Models that answered but have no price in the table; their cost is missing from usd. */
  unpriced: string[];
}

/**
 * A batch whose runs may still need sending. The process working on it renews its heartbeat; a
 * batch whose heartbeat has gone quiet was cut off, and another process may claim it.
 */
export interface OpenBatch {
  id: string;
  vendorId: string;
  briefHash: string;
  lane: string;
  budgetUsd?: number;
}

export interface Store {
  init(): Promise<void>;
  upsertVendor(v: Vendor): Promise<void>;
  getVendor(id: string): Promise<Vendor | null>;
  listVendors(): Promise<Vendor[]>;
  /** Registering the same content twice is a no-op; changing content gives a new hash. */
  registerBrief(b: Brief): Promise<void>;
  getBrief(hash: string): Promise<Brief | null>;
  listBriefs(vendorId: string): Promise<Brief[]>;
  saveRun(r: RunRecord): Promise<void>;
  getRun(id: string): Promise<RunRecord | null>;
  listRuns(filter: { vendorId: string; stage?: number; briefHash?: string }): Promise<RunRecord[]>;
  saveScore(s: RunScore): Promise<void>;
  listScores(runIds: string[]): Promise<RunScore[]>;
  saveConsoleTurn(t: ConsoleTurn): Promise<void>;
  listConsoleTurns(): Promise<ConsoleTurn[]>;
  /** Records a batch as open, owned by `owner`. */
  openBatch(b: OpenBatch, owner: string): Promise<void>;
  /** Renews the heartbeat. False if the batch is closed or another process has claimed it. */
  renewBatch(id: string, owner: string): Promise<boolean>;
  /** Takes over an open batch with no heartbeat for `staleMs`. Only one caller can succeed. */
  claimBatch(id: string, owner: string, staleMs: number): Promise<boolean>;
  closeBatch(id: string, owner: string): Promise<void>;
  listOpenBatches(): Promise<OpenBatch[]>;
}
