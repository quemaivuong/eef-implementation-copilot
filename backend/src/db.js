// Single shared Postgres pool (Supabase / pgvector).

import pg from 'pg';
import { config, requireDatabase } from './config.js';

const { Pool } = pg;

let pool;
export function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: requireDatabase(),
      // Supabase requires TLS; allow the managed cert without pinning in dev.
      ssl: config.databaseUrl.includes('supabase')
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return pool;
}

export function query(text, params) {
  return getPool().query(text, params);
}

// Render a JS number[] as a pgvector literal, e.g. '[0.1,0.2,...]'.
export function toVectorLiteral(vec) {
  return `[${vec.map((x) => (Number.isFinite(x) ? x : 0)).join(',')}]`;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
