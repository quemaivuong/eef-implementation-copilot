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

async function main() {
  const { SOURCES, CHUNKS } = await import(pathToFileURL(seedPath).href);
  const provider = getProvider();
  const pool = getPool();

  console.log(`Seeding ${CHUNKS.length} chunks (provider: ${config.provider}) ...`);
  await pool.query('truncate table evidence_chunks restart identity cascade');

  const texts = CHUNKS.map((c) => c.text);
  const vectors = await provider.embedMany(texts);

  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const sourceName = SOURCES[c.source_label] || c.source_label;
    await pool.query(
      `insert into evidence_chunks (source_label, source_name, text, risk_tag, embedding)
       values ($1,$2,$3,$4,$5::vector)`,
      [c.source_label, sourceName, c.text, c.risk_tag || null, toVectorLiteral(vectors[i])],
    );
  }

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(closePool);
