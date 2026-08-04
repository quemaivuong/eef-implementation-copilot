// Sustain phase — a Knowledge Building "rise-above" move.
//
// The leader shares a short reflection. We embed and store it, retrieve the 2–3
// most similar reflections from OTHER schools — drawing on both the curated
// community set (community_reflections, anonymised by role/school type) and any
// real prior sessions — and synthesise them into ONE shared insight that rises
// above the individual accounts.

import { getProvider } from '../llm/index.js';
import { query, toVectorLiteral } from '../db.js';
import { isProductClean } from './guardrail.js';
import { NO_PRODUCT_RULE } from './constants.js';

// Safe generic used if synthesis keeps slipping a product name through.
const SUSTAIN_FALLBACK =
  'Across these reflections, the shared lesson is that what mattered was not the technology itself but keeping the teaching mechanism, staff buy-in, and a clear way to review the change at the centre of the decision.';

// Retrieve the top-k most similar reflections from the community set + other
// sessions. Falls back to sessions-only if the community table isn't present
// yet (migration 002 not run), so Sustain never hard-fails on it.
async function retrieveNeighbours(literal, sessionId, k = 3) {
  try {
    const { rows } = await query(
      `select reflection, author_tag, similarity from (
         select reflection, author_tag,
                1 - (embedding <=> $1::vector) as similarity
           from community_reflections
          where embedding is not null
         union all
         select reflection, null::text as author_tag,
                1 - (reflection_embedding <=> $1::vector) as similarity
           from sessions
          where id <> $2 and reflection is not null and reflection_embedding is not null
       ) t
       order by similarity desc
       limit $3`,
      [literal, sessionId, k],
    );
    return rows;
  } catch (err) {
    // Likely: community_reflections table not created yet — fall back cleanly.
    const { rows } = await query(
      `select reflection, null::text as author_tag,
              1 - (reflection_embedding <=> $1::vector) as similarity
         from sessions
        where id <> $2 and reflection is not null and reflection_embedding is not null
        order by reflection_embedding <=> $1::vector
        limit $3`,
      [literal, sessionId, k],
    );
    return rows;
  }
}

export async function runSustain(sessionId, reflection) {
  const text = String(reflection || '').trim();
  if (text.length < 8) {
    return { ok: false, reason: 'Please share a little more in your reflection.' };
  }

  const vec = await getProvider().embed(text);
  const literal = toVectorLiteral(vec);

  await query(
    `update sessions set reflection = $1, reflection_embedding = $2::vector where id = $3`,
    [text, literal, sessionId],
  );

  // 2–3 most similar reflections from the community set + other sessions.
  const neighbours = await retrieveNeighbours(literal, sessionId, 3);

  if (!neighbours.length) {
    return {
      ok: true,
      insight:
        'Yours is the first reflection in the shared record. As other schools add theirs, a shared "rise-above" insight will be synthesised here.',
      contributingCount: 0,
      contributors: [],
    };
  }

  const others = neighbours
    .map((n, i) => `Reflection ${i + 1}${n.author_tag ? ` (${n.author_tag})` : ''}: ${n.reflection}`)
    .join('\n');
  const contributors = [...new Set(neighbours.map((n) => n.author_tag).filter(Boolean))];

  const system = `You are facilitating a Knowledge Building "rise-above" among school leaders.
${NO_PRODUCT_RULE}

Read the reflections and synthesise ONE shared insight that rises above them — a higher-level idea that connects and transcends the individual accounts, that no single reflection stated on its own. Two or three sentences. Do not merely summarise or list; do not attribute to specific schools.`;

  const prompt = `This leader's reflection:\n${text}\n\nOther schools' reflections:\n${others}\n\nWrite the single rise-above insight.`;

  // Generate; if a product name slips through, regenerate once, then fall back
  // to a safe generic — the insight shown is always product-free.
  let insight = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    insight = (await getProvider().chat({ system, prompt, maxTokens: 300, temperature: 0.4 })).trim();
    if (isProductClean(insight)) {
      return { ok: true, insight, contributingCount: neighbours.length, contributors };
    }
  }
  return { ok: true, insight: SUSTAIN_FALLBACK, contributingCount: neighbours.length, contributors };
}
