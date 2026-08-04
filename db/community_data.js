// Mock community reflections for the Sustain phase — anonymised by role and
// school type, never by name. Loaded by `npm run seed` into the
// community_reflections table (see db/migrations/002_community_reflections.sql)
// and embedded with the active provider so similarity matching is comparable to
// the query embedding computed at request time.
//
// Spans the four constructs (technological, relational, epistemic, procedural)
// and three risks (cognitive offloading, data privacy, digital divide) so the
// rise-above synthesis has real, varied material to draw from.

export const COMMUNITY_REFLECTIONS = [
  { author_tag: 'Deputy head, secondary academy', focus_area: 'technological', reflection: 'We trialled a GenAI feedback tool for a term. It worked well most days, but the two times it gave inconsistent grading feedback undid a lot of staff trust at once. Reliability matters more than features.' },
  { author_tag: 'Headteacher, small rural primary', focus_area: 'relational', reflection: 'I made the decision without really bringing staff along. Even though the tool itself was fine, the rollout felt done to people, not with them, and adoption stalled for months.' },
  { author_tag: 'SENCo, all-through school', focus_area: 'epistemic', reflection: "We asked for evidence the tool actually improved outcomes for pupils with dyslexia specifically, not just general engagement. The vendor didn't have it. That was the real red flag, not the price." },
  { author_tag: 'Assistant head, large secondary', focus_area: 'procedural', reflection: 'No one got proper time to trial it before rollout. By the time staff had questions, we were already three weeks into using it live with pupils.' },
  { author_tag: 'Head of department, secondary academy', focus_area: 'cognitive offloading', reflection: 'Pupils started submitting GenAI-drafted first attempts without doing their own thinking first. We had to redesign the task so the tool came in after their own draft, not before it.' },
  { author_tag: 'Headteacher, small rural primary', focus_area: 'data privacy', reflection: 'We nearly signed off on a tool before checking where pupil writing samples were actually stored. Running a proper data protection impact assessment first would have saved us a difficult conversation later.' },
  { author_tag: 'Digital lead, multi-academy trust', focus_area: 'digital divide', reflection: 'The tool assumed every pupil had a device and reliable internet at home for the homework component. A third of our cohort didn\'t, and we found out after launch, not before.' },
  { author_tag: 'Deputy head, medium secondary', focus_area: 'relational', reflection: "Naming one trial owner and one clear success measure before we started made the biggest difference. Without that, everyone had a different idea of whether it was 'working'." },
  { author_tag: 'Headteacher, urban primary', focus_area: 'technological', reflection: 'We watched for whether it failed gracefully or silently. The one that flagged its own uncertainty to teachers earned far more trust than the one that just guessed confidently.' },
  { author_tag: 'SENCo, secondary academy', focus_area: 'epistemic', reflection: "A vague claim like 'supports dyslexic learners' turned out to mean almost nothing in practice. We started asking vendors to name the specific mechanism, not just the category of pupil." },
];
