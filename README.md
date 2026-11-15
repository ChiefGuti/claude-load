# claude-load

A portable, production-quality Claude Code CLI environment. Clone it on any machine, open Claude Code inside the repo, and it guides you through setup interactively.

Everything here was built and battle-tested over multiple sessions: 18 specialized agents, 8 safety and quality hooks, 21 slash commands, a knowledge vault structure, and a shell configuration with a built-in cheat sheet.

```sh
git clone https://github.com/<your-username>/claude-load ~/Projects/claude-load
cd ~/Projects/claude-load
claude   # Claude reads CLAUDE.md and guides you through setup
```

---

## What Gets Installed

| Component | Count | Destination |
|---|---|---|
| Subagents | 18 | `~/.claude/agents/` |
| Hook scripts | 8 | `~/.claude/hooks/` |
| Slash commands | 21 | `~/.claude/commands/` |
| Skills | 4 | `~/.claude/skills/` (phone-check, before-after-board, public-copy-gate, cold-reader-panel) |
| Config templates | 2 | customize → `~/.claude/` |
| Shell snippet | 1 | append to `~/.zshrc` |

---

## Prerequisites

```sh
# Homebrew (macOS)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Python 3.14
brew install python@3.14

# Node (Homebrew; the hooks need a current Node on PATH, no version manager required)
brew install node

# Claude Code CLI: install it as the current Claude Code docs describe (use brew, not npm -g)

# Formatters (used by format-code hook)
brew install ruff prettier

# Optional
brew install --cask obsidian iterm2
brew install --cask powerlevel10k
sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
```

Verify:
```sh
python3 --version   # 3.14.x
node --version      # v22.x
claude --version    # 2.x+
```

---

## Installation

### 1. Clone and open

```sh
git clone https://github.com/<your-username>/claude-load ~/Projects/claude-load
cd ~/Projects/claude-load
claude
```

Claude reads `CLAUDE.md` automatically and walks you through the steps. Or follow the manual steps below.

---

### 2. Copy agents

```sh
mkdir -p ~/.claude/agents
cp agents/*.md ~/.claude/agents/
```

### 3. Copy and enable hooks

```sh
mkdir -p ~/.claude/hooks
cp hooks/* ~/.claude/hooks/
chmod +x ~/.claude/hooks/*.sh ~/.claude/hooks/*.py
```

### 4. Copy slash commands

```sh
mkdir -p ~/.claude/commands
cp commands/*.md ~/.claude/commands/
```

### 5. Configure settings.json

```sh
sed "s|\$HOME|$HOME|g" config/settings.json.template > ~/.claude/settings.json
python3 -c "import json; json.load(open('$HOME/.claude/settings.json')); print('settings.json valid')"
```

### 6. Set up global CLAUDE.md

```sh
cp config/CLAUDE.md.template ~/.claude/CLAUDE.md
$EDITOR ~/.claude/CLAUDE.md
```

Fill in the placeholders:
- `<PROJECT_NAME>`, `<SHORT_DESCRIPTION>`, `<ABSOLUTE_PATH>` — your projects
- `<YOUR_USERNAME>` — your macOS username (`echo $USER`)
- Tech stack rows — your actual tools and versions

### 7. Add shell aliases

Review `zshrc-snippet.zsh`, customize the project aliases at the top, then:

```sh
cat zshrc-snippet.zsh >> ~/.zshrc
source ~/.zshrc
```

### 8. Wire GitHub MCP (optional)

```sh
mkdir -p ~/.github
echo "ghp_your_token_here" > ~/.github/token   # replace with your real PAT
chmod 600 ~/.github/token
claude mcp add github --token-file ~/.github/token
```

Generate a PAT at `https://github.com/settings/tokens` with `repo` and `read:org` scopes.

> Note: Your GitHub username for MCP calls (`mcp__github__*`) may differ from your local `$USER`. Save it in your memory file.

### 9. Configure vault-inject (optional)

Create `~/.claude/projects.json` to activate automatic context injection:

```json
{
  "vault": "/path/to/your/vault/projects",
  "projects_root": "/path/to/your/projects",
  "known": ["project-a", "project-b"]
}
```

Create one `.md` note per project in your vault's `projects/` folder, named to match the folder (e.g. `project-a.md`). See `vault/projects/_template.md` for the structure.

---

## First-Day Verification

```sh
# 1. Hooks are executable
ls -la ~/.claude/hooks/*.sh ~/.claude/hooks/*.py | head -5
# Expect: -rwxr-xr-x on all

# 2. Settings file is valid JSON
python3 -c "import json; json.load(open('$HOME/.claude/settings.json')); print('Valid')"

# 3. Global CLAUDE.md exists
test -f ~/.claude/CLAUDE.md && echo "Found"

# 4. Memory directory
mkdir -p ~/.claude/projects/-Users-$USER/memory
echo "Memory path ready"

# 5. GitHub token (if using MCP)
test -f ~/.github/token && stat -f "%Sp" ~/.github/token   # expect -rw-------

# 6. Formatters available
which black prettier

# 7. Smoke test
claude --print "say hello"
```

---

## Plugins, status line and token meter (added 2026-11-15)

The live setup this repo came from has moved past the original install:
- **Plugins** enabled in `settings.json` under `enabledPlugins` (for example superpowers, vercel, github, figma, playwright, frontend-design, skill-creator). Install the ones you want with `/plugin`.
- **Skills** live in `skills/` and install to `~/.claude/skills/` (`cp -R skills/* ~/.claude/skills/`). They are the web-review skills: `phone-check` (390 px render check), `before-after-board` (screenshots at 1440 and 390, light and dark, as one board), `public-copy-gate` (agent notes, private strings and broken links on rendered pages), `cold-reader-panel` (persona readers over the rendered text).
- **Status line + `ccq`**: the status line script feeds the real rate-limit numbers to the `ccq` token meter; `settings.json.template` now carries the `statusLine`, `enabledPlugins`, `enableWorkflows` and `effortLevel` keys (the status line script itself is machine-specific and not in this repo). `ccq` itself lives in its own repo.

Keep `config/settings.json.template` in step with your live `~/.claude/settings.json` (remove secrets and machine paths before copying keys over).

---

## Hook Reference

| Event | Script | Purpose |
|---|---|---|
| `UserPromptSubmit` | `validate-prompt.sh` | Blocks dangerous prompts (`rm -rf /`, `drop database`) |
| `UserPromptSubmit` | `context-tracker.py` | Tracks token usage per request |
| `UserPromptSubmit` | `vault-inject.py` | Auto-injects matching vault note when in a known project |
| `PreToolUse(Bash)` | `pre-tool-check.sh` | Blocks destructive shell commands; audit logs all Bash |
| `PostToolUse(Bash)` | `log-bash.sh` | Appends every command to `~/.claude/bash-commands.log` |
| `PostToolUse(Write\|Edit)` | `format-code.sh` | Runs `black` (Python), `prettier` (JS/TS) after writes |
| `PostToolUse(Write\|Edit)` | `security-scan.sh` | Non-blocking warning on hardcoded secrets / API keys |
| `PostToolUse(Write\|Edit)` | `dependency-check.sh` | Runs `pip-audit` / `npm audit` when manifests change |
| `Stop` | `context-tracker.py` | Reports token delta at end of response |

---

## Agent Reference

### Code Review
| Agent | When to use |
|---|---|
| `code-reviewer` | PR or file review — style, logic, maintainability |
| `clean-code-reviewer` | Readability and simplicity focus |
| `secure-reviewer` | Hardcoded secrets, injection, auth issues |
| `pr-review-security-reviewer` | Security pass on a full PR diff |
| `pr-review-test-checker` | Test coverage and quality on a PR |
| `pr-review-performance-analyzer` | N+1 queries, blocking I/O, memory leaks |

### Debugging & Performance
| Agent | When to use |
|---|---|
| `debugger` | Diagnose a bug from a stack trace |
| `performance-optimizer` | Profile and optimize slow code paths |

### Documentation
| Agent | When to use |
|---|---|
| `documentation-writer` | Prose docs and READMEs |
| `documentation-api-documenter` | OpenAPI / docstring-level API docs |
| `documentation-code-commentator` | Inline comments for complex code |
| `documentation-example-generator` | Usage examples for a function or module |

### Implementation & Testing
| Agent | When to use |
|---|---|
| `implementation-agent` | Implement a feature from a spec or issue |
| `test-engineer` | Write unit and integration tests |
| `data-scientist` | pandas, SQL, Plotly analysis |

### Infra & DevOps
| Agent | When to use |
|---|---|
| `devops-automation-deployment-specialist` | Vercel / GitHub Actions setup |
| `devops-automation-incident-commander` | Coordinate a production incident |
| `devops-automation-alert-analyzer` | Analyze logs and monitoring alerts |

---

## Slash Command Reference

### Daily workflow
| Command | What it does |
|---|---|
| `/commit` | Stage + write conventional commit + commit |
| `/push-all` | Stage all + commit + push |
| `/pr` | Create a GitHub PR with structured description |
| `/wrap-up` | Session close: quality check + memory update |

### Code quality
| Command | What it does |
|---|---|
| `/optimize` | Profile and suggest optimizations |
| `/unit-test-expand` | Expand pytest coverage |
| `/doc-refactor` | Refactor docs for clarity |
| `/ultrathink <prompt>` | Force extended thinking on any prompt |

### PR review
| Command | What it does |
|---|---|
| `/pr-review-review-pr` | Full PR review (routes to subagents) |
| `/pr-review-check-tests` | Test coverage pass |
| `/pr-review-check-security` | Security pass |

### Documentation
| Command | What it does |
|---|---|
| `/documentation-generate-readme` | Generate a project README |
| `/documentation-generate-api-docs` | Generate API docs |
| `/documentation-validate-docs` | Verify docs match the code |
| `/documentation-sync-docs` | Sync docs after code changes |

### DevOps
| Command | What it does |
|---|---|
| `/devops-automation-deploy` | Trigger a deploy |
| `/devops-automation-rollback` | Roll back the last deploy |
| `/devops-automation-status` | Status of running services |
| `/devops-automation-incident` | Incident response workflow |
| `/setup-ci-cd` | Scaffold a CI/CD pipeline |

---

## Memory System

Claude Code persists context across sessions in:
```
~/.claude/projects/-Users-<YOUR_USERNAME>/memory/
├── MEMORY.md          ← index — always update when adding files
├── environment_shortcuts.md
├── github_account.md
└── roadmap_next_level.md
```

Create the directory and seed the index:
```sh
mkdir -p ~/.claude/projects/-Users-$USER/memory
cat > ~/.claude/projects/-Users-$USER/memory/MEMORY.md << 'EOF'
# Memory Index

## Reference Files

- [Environment Shortcuts](environment_shortcuts.md) — aliases, shortcuts, commands reference
- [GitHub Account](github_account.md) — GitHub username, MCP notes

## Roadmap

- [Next-Level Roadmap](roadmap_next_level.md) — planned improvements
EOF
```

Always update `MEMORY.md` after adding any new memory file.

---

## Knowledge Vault (optional)

A curated markdown knowledge base — the *why* behind your setup, not the *what*.

```
~/Documents/Obsidian/ClaudeVault/
├── SETUP_GUIDE.md          ← master replication guide
├── meta/
│   ├── stack.md            ← tech stack versions and rationale
│   ├── environment.md      ← shell, hooks, MCP wiring
│   └── decisions.md        ← append-only decision log
└── projects/
    └── _template.md        ← one note per project
```

Seed it from this repo:
```sh
mkdir -p ~/Documents/Obsidian/ClaudeVault/{meta,projects}
cp vault/meta/*.md ~/Documents/Obsidian/ClaudeVault/meta/
cp vault/projects/_template.md ~/Documents/Obsidian/ClaudeVault/projects/
```

The `vault-inject.py` hook automatically loads the matching project note when you open Claude Code inside a known project directory.

---

## Model Reference

| Model | When |
|---|---|
| `claude-opus-4-7` (default) | Architecture, hard debugging, deep review |
| `claude-sonnet-4-6` | Most feature implementation — best speed/quality balance |
| `claude-haiku-4-5` | Simple reads, scripted edits, lowest cost |
| `/ultrathink <prompt>` | Extended thinking — high accuracy, higher cost |

Switch models:
```sh
cc                  # Opus 4.7 (default via settings.json)
ccopus              # explicit Opus alias
ccsonnet            # explicit Sonnet alias
/model claude-sonnet-4-6  # switch within a session
```

---

## Keeping This Repo Up To Date

This repo is your environment's source of truth.

When you improve a hook, add an agent, or refine a slash command:
1. Edit the file here in `claude-load/`
2. Re-copy to `~/.claude/` (or just work from `~/.claude/` and sync back)
3. Commit and push — you now have a history of your environment's evolution

To onboard a new machine:
```sh
git clone https://github.com/<your-username>/claude-load ~/Projects/claude-load
cd ~/Projects/claude-load && claude
```

Claude reads `CLAUDE.md`, knows it's a setup repo, and walks you through everything.

---

**Estimated setup time:** 30–45 minutes on a fresh machine  
**Platform:** macOS (Apple Silicon or Intel), zsh, Homebrew
