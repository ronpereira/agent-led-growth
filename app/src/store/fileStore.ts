import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Brief, RunRecord, Vendor } from "../engine/types.js";
import type { ConsoleTurn, RunScore, Store } from "./store.js";

/** Local development store: one JSON file. Use Postgres (DATABASE_URL) anywhere real. */
export class FileStore implements Store {
  private data = { vendors: {} as Record<string, Vendor>, briefs: {} as Record<string, Brief>, runs: {} as Record<string, RunRecord>, scores: {} as Record<string, RunScore>, consoleTurns: [] as ConsoleTurn[] };
  private writing: Promise<void> = Promise.resolve();
  constructor(private file: string) {}

  async init() {
    await mkdir(path.dirname(this.file), { recursive: true });
    try {
      this.data = { ...this.data, ...JSON.parse(await readFile(this.file, "utf8")) };
    } catch {
      await this.flush();
    }
  }

  private flush() {
    this.writing = this.writing.then(() => writeFile(this.file, JSON.stringify(this.data, null, 2)));
    return this.writing;
  }

  async upsertVendor(v: Vendor) { this.data.vendors[v.id] = v; await this.flush(); }
  async getVendor(id: string) { return this.data.vendors[id] ?? null; }
  async listVendors() { return Object.values(this.data.vendors); }
  async registerBrief(b: Brief) { if (!this.data.briefs[b.hash]) { this.data.briefs[b.hash] = b; await this.flush(); } }
  async getBrief(hash: string) { return this.data.briefs[hash] ?? null; }
  async listBriefs(vendorId: string) { return Object.values(this.data.briefs).filter((b) => b.vendorId === vendorId); }
  async saveRun(r: RunRecord) { this.data.runs[r.id] = r; await this.flush(); }
  async getRun(id: string) { return this.data.runs[id] ?? null; }
  async listRuns(f: { vendorId: string; stage?: number; briefHash?: string }) {
    return Object.values(this.data.runs)
      .filter((r) => r.vendorId === f.vendorId && (!f.stage || r.stage === f.stage) && (!f.briefHash || r.briefHash === f.briefHash))
      .sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
  }
  async saveScore(s: RunScore) { this.data.scores[s.runId] = s; await this.flush(); }
  async listScores(runIds: string[]) { return runIds.map((id) => this.data.scores[id]).filter(Boolean) as RunScore[]; }
  async saveConsoleTurn(t: ConsoleTurn) { this.data.consoleTurns.push(t); await this.flush(); }
  async listConsoleTurns() { return this.data.consoleTurns; }
}

export function storeFromEnv(): Promise<Store> {
  return (async () => {
    if (process.env.DATABASE_URL) {
      const { PgStore } = await import("./pgStore.js");
      return new PgStore(process.env.DATABASE_URL);
    }
    return new FileStore(process.env.DATA_FILE ?? ".data/store.json");
  })();
}
