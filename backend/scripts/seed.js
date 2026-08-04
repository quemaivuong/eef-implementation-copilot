// Load the placeholder evidence corpus and embed it with the ACTIVE provider.
//
// Re-run after switching LLM_PROVIDER (embeddings from different models are not
// comparable) or after editing db/seed_data.js. Idempotent: truncates first.

import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { getPool, closePool, toVectorLiteral } from '../src/db.js';
import { getProvider } from '../src/llm/index.js';
import { config } from '../src/config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedPath = join(__dirname, '..', '..', 'db', 'seed_data.js');
const communityPath = join(__dirname, '..', '..', 'db', 'community_data.js');

async function seedEvidence(provider, pool) {
  const { SOURCES, CHUNKS } = await import(pathToFileURL(seedPath).href);

  console.log(`Seeding ${CHUNKS.length} evidence chunks (provider: ${config.provider}) ...`);
  await pool.query('truncate table evidence_chunks restart identity cascade');

  const vectors = await provider.embedMany(CHUNKS.map((c) => c.text));
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    await pool.query(
      `insert into evidence_chunks (source_label, source_name, text, risk_tag, embedding)
       values ($1,$2,$3,$4,$5::vector)`,
      [c.source_label, SOURCES[c.source_label] || c.source_label, c.text, c.risk_tag || null, toVectorLiteral(vectors[i])],
    );
  }
}

async function seedCommunity(provider, pool) {
  // Skip gracefully if the table doesn't exist yet (migration not run).
  const { rows } = await pool.query(`select to_regclass('public.community_reflections') as t`);
  if (!rows[0].t) {
    console.log('Skipping community reflections — run `npm run migrate` first (table not found).');
    return;
  }

  const { COMMUNITY_REFLECTIONS } = await import(pathToFileURL(communityPath).href);
  console.log(`Seeding ${COMMUNITY_REFLECTIONS.length} community reflections ...`);
  await pool.query('truncate table community_reflections restart identity');

  const vectors = await provider.embedMany(COMMUNITY_REFLECTIONS.map((r) => r.reflection));
  for (let i = 0; i < COMMUNITY_REFLECTIONS.length; i++) {
    const r = COMMUNITY_REFLECTIONS[i];
    await pool.query(
      `insert into community_reflections (author_tag, focus_area, reflection, embedding)
       values ($1,$2,$3,$4::vector)`,
      [r.author_tag, r.focus_area || null, r.reflection, toVectorLiteral(vectors[i])],
    );
  }
}

async function main() {
  const provider = getProvider();
  const pool = getPool();

  await seedEvidence(provider, pool);
  await seedCommunity(provider, pool);

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(closePool);
