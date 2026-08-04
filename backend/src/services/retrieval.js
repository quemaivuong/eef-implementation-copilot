// pgvector cosine retrieval over the evidence corpus.

import { query, toVectorLiteral } from '../db.js';
import { getProvider } from '../llm/index.js';

// Retrieve the top-k most similar chunks to `text` (optionally restricted to a
// risk_tag). Uses cosine distance (<=>) so smaller = more similar.
export async function retrieveChunks(text, { k = 4, riskTag = null } = {}) {
  const vec = await getProvider().embed(text);
  const literal = toVectorLiteral(vec);

  const params = [literal, k];
  let where = '';
  if (riskTag) {
    where = 'where risk_tag = $3';
    params.push(riskTag);
  }

  const { rows } = await query(
    `select id, source_label, source_name, text, risk_tag,
            1 - (embedding <=> $1::vector) as similarity
       from evidence_chunks
       ${where}
      order by embedding <=> $1::vector
      limit $2`,
    params,
  );
  return rows;
}
