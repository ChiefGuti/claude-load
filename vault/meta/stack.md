---
type: meta
description: Cross-project tech stack and version anchors
tags: [meta, stack, versions, python, node, frameworks]
---

# Stack

Authoritative versions and the reasons they were picked.
If something diverges from these versions, update this file.

## Languages & Runtimes

| Layer | Choice | Notes |
|---|---|---|
| **Python (primary)** | 3.14 (Homebrew) | `brew install python@3.14`; all new venvs use this |
| **Node** | v22 via nvm | `nvm install 22 && nvm alias default 22` |

## Frameworks & Libraries

Fill in what you use. Examples:

| Use case | Tool | Minimum version | Notes |
|---|---|---|---|
| Data app UI | Streamlit | ≥1.35 | Streamlit dashboards |
| API framework | FastAPI | latest | Async HTTP API |
| Charts | Plotly | ≥5.22 | Interactive visualizations |
| Database (local) | SQLite | built-in | Single-machine projects |
| Database (cloud) | Turso (libsql) | latest | Serverless SQLite |
| Deployment | Vercel | — | Auto-deploys on push to `main` |

## Code Formatting

| Language | Tool | Installation |
|---|---|---|
| Python | **black** | `pip install black` |
| JS/TS | **Prettier** | `npm install -g prettier` |

Both run automatically via the `format-code.sh` hook on Write/Edit operations.

## Conventions

- One venv per project, named `venv/`. Always activate before `pip install`.
- Each project root contains `CLAUDE.md` with startup commands and architecture notes.
- No hardcoded secrets. Store tokens with `chmod 600`; use platform secret managers in production.

## Version Pinning Strategy

- Pin to a specific major Python version for all new venvs.
- Don't mix versions across projects — activate the correct venv.
- Run `pip-audit` on dependency changes (automated via `dependency-check.sh` hook).
