---
type: project
description: <one-line summary of this project>
tags: [project, <tech-tags>]
---

# <Project Name>

One paragraph mental model: what this project is, what problem it solves, and who uses it.

---

## Architecture

- **Entry point:** `<file>.py` / `<file>.ts`
- **Data layer:** `<db-file>` or `<cloud-service>`
- **API:** `<framework>` at `<path>`
- **Deployment:** `<platform>` — auto-deploys on push to `<branch>`

Key files:
- `<file>` — <purpose>
- `<file>` — <purpose>

---

## Startup

```sh
source venv/bin/activate
pip install -r requirements.txt
<run command>
```

---

## Conventions

- <naming rule>
- <architecture constraint — e.g. "no raw SQL in page modules">
- <first-match vs last-match behavior if applicable>

---

## Gotchas

- <non-obvious behavior 1>
- <non-obvious behavior 2>
- <anything that would surprise a new contributor>

---

## Roadmap / Open Questions

- [ ] <next planned feature or investigation>

---

## See Also

- `CLAUDE.md` in project root — startup commands, architecture
- `meta/stack.md` — version anchors
- `meta/decisions.md` — why these choices were made
