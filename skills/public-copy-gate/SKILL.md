---
name: public-copy-gate
description: Use before showing or shipping any content change to a public site or document, and after any agent has written page copy: catches agent working notes on public pages ("Edits: ...", "Nothing else changed", "TBD", "as an AI"), private strings from a per-project redaction list, and broken internal or external links. Trigger phrases: "check the site before I ship", "are there notes left on the pages", "verify all links", "public gate".
---

# Public-copy gate

Agents publish their own apparatus: edit notes, process rules, decision logs in the third person, private paths. Type checks and builds never see it. This gate does, on the RENDERED pages.

## Steps
1. Serve the production build locally (`next build && next start -p 3400`, or any static server).
2. Links: `node scripts/linkcheck.mjs` (edit `base` at the top; it reads `/sitemap.xml`, fetches every page, checks every internal and external link and every `#anchor`). A 999 from LinkedIn is bot-blocking, not a broken link: check it by hand.
3. Meta-text: grep the rendered text of every page for working notes. Starter patterns: `Edits?:`, `Nothing else changed`, `TBD|TODO|FIXME|lorem`, `as an AI`, `the agent`, `Sergio:` (third person quotes of the owner), `placeholder`. Use the project's own pattern list if it has one (for example the redaction grep in its AGENTS.md) and add it to the patterns.
4. Redaction list: private strings the project must never publish (employer project names, internal hostnames, file paths, family data, prices). Read them from the project's config or AGENTS.md; do not invent them.
5. Report every hit with page and line. Fix plain bugs; for copy, propose a change and wait: never rewrite the owner's words silently.
6. Run it again after the fix. A clean run is the only "done".

## Notes
- Source greps miss what only exists after rendering (MDX, CMS); that is why this crawls output.
- Overlaps with the project's own copy grep: keep that grep as the source of the redaction list and call this skill for the rest.
