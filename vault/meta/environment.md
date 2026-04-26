---
type: meta
description: Shell, paths, hooks, MCP, and Claude Code wiring
tags: [meta, environment, shell, paths, hooks, mcp, configuration]
---

# Environment

How Claude Code is configured. If replicating this setup, follow `README.md`.

## Shell & Package Manager

- **Shell:** zsh with oh-my-zsh, Powerlevel10k theme
- **Package manager:** Homebrew (Python, Node, Ollama, etc.)
- **Python 3.14:** Homebrew path; each project has its own venv
- **Node 22:** Managed via `nvm`

### Key environment variables (add to `~/.zshrc`)

```sh
export GITHUB_TOKEN=$(cat ~/.github/token 2>/dev/null)
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
alias cc="claude"
alias activate="source venv/bin/activate"
```

---

## Key Paths

| Path | Purpose |
|---|---|
| `~/.claude/CLAUDE.md` | Global rules (project taxonomy, stack, agents, hooks) |
| `~/.claude/settings.json` | Hook wiring + default model |
| `~/.claude/agents/` | Specialized agent definitions |
| `~/.claude/commands/` | Slash command definitions |
| `~/.claude/hooks/` | Shell/Python scripts that fire on Claude Code events |
| `~/.claude/projects/-Users-$USER/memory/` | Persistent memory (auto-created by Claude Code) |
| `~/.github/token` | GitHub personal access token (chmod 600) |
| `~/Documents/Projects/` | Main project repos |
| `~/Documents/Obsidian/ClaudeVault/` | Knowledge vault (optional) |

---

## Hooks

| Event | Script | Purpose |
|---|---|---|
| `UserPromptSubmit` | `validate-prompt.sh` | Blocks dangerous prompt phrases |
| `UserPromptSubmit` | `context-tracker.py` | Pre-request token count |
| `UserPromptSubmit` | `vault-inject.py` | Injects matching vault note |
| `PreToolUse(Bash)` | `pre-tool-check.sh` | Blocks destructive shell commands |
| `PostToolUse(Bash)` | `log-bash.sh` | Audit trail of every bash command |
| `PostToolUse(Write\|Edit)` | `format-code.sh` | Auto-formats Python and JS/TS |
| `PostToolUse(Write\|Edit)` | `security-scan.sh` | Warns on hardcoded secrets |
| `PostToolUse(Write\|Edit)` | `dependency-check.sh` | Runs pip-audit/npm audit on manifests |
| `Stop` | `context-tracker.py` | Reports token usage delta |

### Disabled hooks (shipped but not wired)

| Script | Why disabled |
|---|---|
| `notify-team.sh` | No Slack/Discord webhook configured |
| `context-tracker-tiktoken.py` | Requires `tiktoken` package |
| `pre-commit.sh` | Projects don't have test suites yet |

---

## MCP Servers

### GitHub MCP

Wire once:
```sh
claude mcp add github --token-file ~/.github/token
```

After connecting, use `mcp__github__*` tools in Claude Code prompts.

> Note: Your GitHub username for MCP calls may differ from your local `$USER`.
> Save it in your memory file `github_account.md`.

### Obsidian vault (filesystem-only)

No MCP server needed for v1. Claude reads vault notes via the standard `Read` tool.
Upgrade to Obsidian Local REST API + MCP when vault exceeds ~30 notes.

### SQLite MCP (optional)

Point at your local `.db` file for natural-language queries.

---

## Troubleshooting

**Hook doesn't fire:**
1. Check `~/.claude/settings.json` for typos in the hook command path
2. Verify hook is executable: `ls -la ~/.claude/hooks/*.sh` (expect `-rwxr-xr-x`)
3. Run directly: `bash ~/.claude/hooks/format-code.sh`

**GitHub MCP not working:**
1. `cat ~/.github/token | head -c 20` — token must be present
2. `echo $GITHUB_TOKEN` — must be set in shell
3. `claude mcp list` — GitHub must appear as connected

**Memory not persisting:**
1. `ls ~/.claude/projects/-Users-$USER/memory/` — directory must exist
2. `MEMORY.md` index must list the file you added
