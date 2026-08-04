-- Community reflections for the Sustain phase.
--
-- The Sustain "rise-above" synthesis retrieves the most similar reflections
-- from OTHER schools. This table seeds a curated, anonymised community set so
-- the similarity matching has something to draw from before real sessions
-- accumulate. Reflections from live sessions still contribute too (see
-- sustain.js), so the pool grows over time.
--
-- Anonymised by role and school type — never by name.

create table if not exists community_reflections (
  id          serial primary key,
  author_tag  text not null,          -- e.g. 'Deputy head, secondary academy'
  focus_area  text,                    -- construct or risk this reflection speaks to
  reflection  text not null,
  embedding   vector(768),
  created_at  timestamptz not null default now()
);
