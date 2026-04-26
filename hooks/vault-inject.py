#!/usr/bin/env python3
"""Auto-inject the matching vault project note as additional context.

Hook: UserPromptSubmit

Reads your project list from ~/.claude/projects.json (see below).
If the current working directory is inside a known project path,
reads the corresponding vault note and emits it as additionalContext.
Silent no-op if no match is found.

## Setup

1. Create ~/.claude/projects.json:

{
  "vault": "/path/to/your/vault/projects",
  "projects_root": "/path/to/your/projects",
  "known": ["project-a", "project-b", "project-c"]
}

2. Create one .md note per project in your vault/projects/ folder,
   named exactly matching the project folder name (e.g. project-a.md).

3. Wire this script in ~/.claude/settings.json under UserPromptSubmit.
"""
import json
import os
import sys
from pathlib import Path

CONFIG_PATH = Path.home() / ".claude" / "projects.json"

# Defaults — used if config file doesn't exist
DEFAULT_VAULT = Path.home() / "Documents" / "Obsidian" / "ClaudeVault" / "projects"
DEFAULT_PROJECTS_ROOT = Path.home() / "Documents" / "Projects"
DEFAULT_KNOWN: set[str] = set()


def load_config():
    if CONFIG_PATH.exists():
        try:
            cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            vault = Path(cfg.get("vault", DEFAULT_VAULT))
            projects_root = Path(cfg.get("projects_root", DEFAULT_PROJECTS_ROOT))
            known = set(cfg.get("known", []))
            return vault, projects_root, known
        except (json.JSONDecodeError, KeyError):
            pass
    return DEFAULT_VAULT, DEFAULT_PROJECTS_ROOT, DEFAULT_KNOWN


def find_project(cwd: Path, projects_root: Path, known: set) -> str | None:
    try:
        rel = cwd.resolve().relative_to(projects_root.resolve())
    except ValueError:
        return None
    name = rel.parts[0] if rel.parts else None
    return name if name in known else None


def main() -> int:
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        payload = {}

    cwd_str = payload.get("cwd") or os.getcwd()
    cwd = Path(cwd_str)

    vault, projects_root, known = load_config()

    project = find_project(cwd, projects_root, known)
    if not project:
        return 0

    note = vault / f"{project}.md"
    if not note.exists():
        return 0

    content = note.read_text(encoding="utf-8")
    context = (
        f"## Vault note for `{project}`\n"
        f"_(injected from {note})_\n\n{content}"
    )
    print(json.dumps({"additionalContext": context}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
