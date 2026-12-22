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
}
