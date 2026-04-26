---
type: meta
description: Append-only log of consequential decisions about this Claude Code setup
tags: [meta, decision, architecture, tradeoff]
---

# Decisions

Append-only log of setup decisions. Each entry documents the date, decision, rationale, and verification.

Use this file to understand *why* the environment is set up the way it is — helpful for future decisions and tradeoffs.

---

## Template — copy for each new decision

```
## YYYY-MM-DD — <short title>

**Decision:** <what was decided>

**Rationale:**
- <reason 1>
- <reason 2>

**Verification:**
- <how you confirmed it works>

**Gotcha:** <any surprises or non-obvious behavior>

**Next review:** <date or trigger>
```

---

## Example entries (from the original setup)

### 2026-04-26 — GitHub MCP wired up

**Decision:** Use GitHub MCP server with PAT stored at `~/.github/token` (chmod 600).

**Rationale:**
- Agents and PR review commands had no GitHub connection
- MCP closes the code→PR→merge loop without manual copy-paste
- PAT stored locally with strict permissions instead of committed to repo

**Verification:** Listed commits on a real repo via `mcp__github__list_commits`.

**Gotcha:** GitHub username for MCP calls may differ from local `$USER`. Save it in memory.

**Next review:** When adding a third MCP server — decide on credential storage pattern.

---

### 2026-04-26 — Obsidian vault as filesystem-only knowledge layer

**Decision:** Markdown knowledge base at `~/Documents/Obsidian/ClaudeVault/`. Skip MCP for v1.

**Rationale:**
- Read/Write/Grep tools already handle markdown perfectly
- Real leverage is content discipline, not the MCP connection
- Filesystem-only: no dependency on Obsidian app being open, works headless, easy to version

**Revisit when:** Vault grows to 30+ notes and tag/backlink queries become painful.

---

### 2026-04-25 — Memory system layout

**Decision:** Memory in `~/.claude/projects/-Users-$USER/memory/`, with `MEMORY.md` as the index.

**Rationale:**
- Sanitized cwd-based path ensures consistency across sessions
- Index file prevents orphaned memory files
- Optional YAML frontmatter supports future routing automation

---

### 2026-04-24 — Hook system architecture

**Decision:** 8 active hooks in `~/.claude/hooks/`, wired via `settings.json`.

**Rationale:**
- Centralized directory: easy to audit and maintain
- `settings.json` as single source of truth for what's wired
- Active hooks cover safety + observability + code quality

**Gotcha:**
- `format-code.sh` only runs if `black`/`prettier` are installed globally
- `security-scan.sh` is advisory only — never blocks file writes
- `log-bash.sh` grows unboundedly — rotate monthly

---

## Pending decisions

Add new decisions here when made, then promote to history above once documented.
