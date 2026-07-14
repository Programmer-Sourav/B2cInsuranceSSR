import { Pool } from "pg";

/**
 * Single pooled RDBMS (PostgreSQL) connection, reused across requests.
 * All tenant-scoped queries MUST filter by tenant_id (see docs schema) —
 * this file only owns connection lifecycle, not query composition, which
 * lives in lib/api/reads and lib/api/writes to keep reads/writes separate.
 */

let pool;

export function getDbPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10
    });
  }
  return pool;
}

export async function query(text, params) {
  const client = getDbPool();
  return client.query(text, params);
}
