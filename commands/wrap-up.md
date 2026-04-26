---
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git add:*), Bash(git commit:*), Bash(pytest:*), Bash(ruff:*), Agent, Read, Write, Edit, Glob, Grep
argument-hint: [optional notes about what was done]
description: Close out a coding session — review, commit any pending changes, and update memory
---

## Context

- Current git status: !`git status`
- Current branch: !`git branch --show-current`
- Recent commits: !`git log --oneline -5`
- Current diff (unstaged): !`git diff HEAD`

## Your task

Close out the current coding session cleanly. Follow these steps **in order**:

### Step 1 — Run quality checks
Run `ruff check .` and `pytest` (or the project's test command). Report results briefly. If there are failures, fix them before proceeding.

### Step 2 — Commit any pending changes
If `git status` shows uncommitted changes, create a git commit following conventional commits format (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`). If the working tree is already clean, skip this step and say so.

### Step 3 — Update memory
Update the project memory file for the current working directory to reflect:
- What was completed today (summarized, not a task list)
- Any known limitations or blockers discovered
- The recommended next step for the next session

Memory files live at: `~/.claude/projects/-Users-sergiogutierrez-Documents-Projects/memory/`
MEMORY.md is the index at that path — update the relevant project entry if the description has changed.

### Step 4 — Session summary
Output a brief (3–5 bullet) summary of what was accomplished today and what the next session should pick up.

If notes were provided via arguments, incorporate them: $ARGUMENTS

---
**Last Updated**: April 20, 2026
