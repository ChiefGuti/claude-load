---
name: cold-reader-panel
description: Use when someone says a site, app, deck or document set "feels off", generic, verbose, sloppy, AI-made, too simple or "not me", asks "what's wrong with it" or "what would a recruiter/customer think", or before any redesign of something that already exists. Renders every page to plain text, has goal-driven persona readers plus a copy editor judge it, then fact-checks the editor's flags before anything is changed. Do not use for visual polish questions (use design-review) or for a new project with no content yet.
---

# Cold-reader panel

Agents polish whatever design they find and review only what tools measure (contrast, tap targets, builds). They never read the site as a visitor with a goal. In the website case this found the real problem in one run: "a lab notebook dressed as a datasheet", the owner's working notes published as content, 22 repetitions, 43 stale items.

## Steps
1. Goal first. Ask the owner once, in one message: who must arrive, from where, wanting what, and what should they do next. If unanswered, propose 3 personas and go.
2. Render every route to plain text from the BUILT output (no design, no images), one file per page, into a dated folder OUTSIDE the repo.
3. One subagent per persona. Give it ONLY the text and the persona. Fixed JSON schema: path_taken, ten_seconds, two_minutes, what_the_site_is_for, confusing_or_weak (quotes), looked_for_but_missing, next_action, verdict_for_goal. Run them in parallel.
4. One copy-editor subagent over all text. Fixed schema with counts: repetition, stale_or_inconsistent, internal_process_on_public_page, machine_tone, jargon, human_moments (what to keep).
5. Fact-check gate: every stale/inconsistent flag is checked against the primary source (repo, record, measurement) by a verifier. Expect many false alarms (17 of 43 once). Apply nothing unverified.
6. Write `assessment-<date>.md`: one-line verdict, top five causes with counts, a KEEP list of the best passages (the voice to match), the raw JSON beside it.
7. Order the work: cut first (apparatus, repetition), then fix verified facts, then redesign. Show the owner the assessment before building.

## Rules
- Persona agents must not see the repo or the design, only text. Otherwise they excuse what they can see.
- Never rewrite the owner's voice from this report: propose cuts and reorderings; every new sentence comes from the owner.
- Overlap: design-review judges visuals; this judges purpose and content.
