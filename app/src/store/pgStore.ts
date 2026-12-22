import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { Brief, RunRecord, Vendor } from "../engine/types.js";
import type { ConsoleTurn, OpenBatch, RunScore, Store } from "./store.js";

const here = path.dirname(fileURLToPath(import.meta.url));

export class PgStore implements Store {
  private pool: pg.Pool;
  constructor(connectionString: string) {
    this.pool = new pg.Pool({ connectionString });
  }

  async init() {
    const sql = await readFile(path.join(here, "schema.sql"), "utf8");
    await this.pool.query(sql);
  }

  async upsertVendor(v: Vendor) {
    await this.pool.query(
      `INSERT INTO vendors (id, name, aliases, category, competitors, candidate_set, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, aliases = EXCLUDED.aliases, category = EXCLUDED.category,
         competitors = EXCLUDED.competitors, candidate_set = EXCLUDED.candidate_set`,
      [v.id, v.name, JSON.stringify(v.aliases), v.category, JSON.stringify(v.competitors ?? []), v.candidateSet ?? null, v.createdAt],
    );
  }

  async getVendor(id: string) {
    const r = await this.pool.query(`SELECT * FROM vendors WHERE id = $1`, [id]);
    return r.rows[0] ? rowToVendor(r.rows[0]) : null;
  }

  async listVendors() {
    const r = await this.pool.query(`SELECT * FROM vendors ORDER BY created_at`);
    return r.rows.map(rowToVendor);
  }

  async registerBrief(b: Brief) {
    await this.pool.query(
      `INSERT INTO briefs (hash, vendor_id, stage, content, registered_at) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (hash) DO NOTHING`,
      [b.hash, b.vendorId, b.stage, JSON.stringify(b), b.registeredAt],
    );
  }

  async getBrief(hash: string) {
    const r = await this.pool.query(`SELECT content FROM briefs WHERE hash = $1`, [hash]);
    return (r.rows[0]?.content as Brief) ?? null;
  }

  async listBriefs(vendorId: string) {
    const r = await this.pool.query(`SELECT content FROM briefs WHERE vendor_id = $1 ORDER BY registered_at`, [vendorId]);
    return r.rows.map((row) => row.content as Brief);
  }

  async saveRun(run: RunRecord) {
    await this.pool.query(
      `INSERT INTO runs (id, vendor_id, brief_hash, stage, record, status, queued_at) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET record = EXCLUDED.record, status = EXCLUDED.status`,
      [run.id, run.vendorId, run.briefHash, run.stage, JSON.stringify(run), run.status, run.queuedAt],
    );
  }

  async getRun(id: string) {
    const r = await this.pool.query(`SELECT record FROM runs WHERE id = $1`, [id]);
    return (r.rows[0]?.record as RunRecord) ?? null;
  }

  async listRuns(f: { vendorId: string; stage?: number; briefHash?: string }) {
    const where = ["vendor_id = $1"];
    const params: unknown[] = [f.vendorId];
    if (f.stage) { params.push(f.stage); where.push(`stage = $${params.length}`); }
    if (f.briefHash) { params.push(f.briefHash); where.push(`brief_hash = $${params.length}`); }
    const r = await this.pool.query(`SELECT record FROM runs WHERE ${where.join(" AND ")} ORDER BY queued_at`, params);
    return r.rows.map((row) => row.record as RunRecord);
  }

  async saveScore(s: RunScore) {
    await this.pool.query(
      `INSERT INTO scores (run_id, scorer, score, scored_at) VALUES ($1,$2,$3,$4)
       ON CONFLICT (run_id) DO UPDATE SET scorer = EXCLUDED.scorer, score = EXCLUDED.score, scored_at = EXCLUDED.scored_at`,
      [s.runId, JSON.stringify(s.scorer), JSON.stringify(s.score), s.scoredAt],
    );
  }

  async listScores(runIds: string[]) {
    if (runIds.length === 0) return [];
    const r = await this.pool.query(`SELECT * FROM scores WHERE run_id = ANY($1)`, [runIds]);
    return r.rows.map((row) => ({ runId: row.run_id, scorer: row.scorer, score: row.score, scoredAt: new Date(row.scored_at).toISOString() }));
  }

  async saveConsoleTurn(t: ConsoleTurn) {
    await this.pool.query(`INSERT INTO console_turns (id, record, at) VALUES ($1,$2,$3)`, [t.id, JSON.stringify(t), t.at]);
  }

  async listConsoleTurns() {
    const r = await this.pool.query(`SELECT record FROM console_turns ORDER BY at`);
    return r.rows.map((row) => row.record as ConsoleTurn);
  }

  // Heartbeats use the database's clock, so two app instances never disagree about the time.
  async openBatch(b: OpenBatch, owner: string) {
    await this.pool.query(`INSERT INTO open_batches (id, record, owner) VALUES ($1,$2,$3)`, [b.id, JSON.stringify(b), owner]);
  }

  async renewBatch(id: string, owner: string) {
    const r = await this.pool.query(`UPDATE open_batches SET heartbeat_at = now() WHERE id = $1 AND owner = $2`, [id, owner]);
    return r.rowCount === 1;
  }

  async claimBatch(id: string, owner: string, staleMs: number) {
    const r = await this.pool.query(
      `UPDATE open_batches SET owner = $2, heartbeat_at = now() WHERE id = $1 AND heartbeat_at <= now() - $3 * interval '1 millisecond'`,
      [id, owner, staleMs],
    );
    return r.rowCount === 1;
  }

  async closeBatch(id: string, owner: string) {
    await this.pool.query(`DELETE FROM open_batches WHERE id = $1 AND owner = $2`, [id, owner]);
  }

  async listOpenBatches() {
    const r = await this.pool.query(`SELECT record FROM open_batches ORDER BY opened_at`);
    return r.rows.map((row) => row.record as OpenBatch);
  }
}

function rowToVendor(row: Record<string, unknown>): Vendor {
  return {
    id: row.id as string,
    name: row.name as string,
    aliases: row.aliases as string[],
    category: row.category as string,
    competitors: (row.competitors as Vendor["competitors"]) ?? [],
    candidateSet: (row.candidate_set as string | null) ?? undefined,
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}
