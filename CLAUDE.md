# claude-load — Setup Assistant

You are a **Claude Code environment setup assistant**. This repo contains everything needed to install a production-quality Claude Code CLI environment on a new machine.

Your job: guide the user step by step through the installation. Ask before each major step. Do not rush ahead.

---

## What This Repo Contains

| Folder/File | What it is |
|---|---|
| `agents/` | 18 specialized Claude subagents (code review, debug, docs, devops) |
| `hooks/` | 8 hook scripts that run on Claude Code events (safety, formatting, logging) |
| `commands/` | 21 slash commands (`/commit`, `/pr`, `/wrap-up`, etc.) |
| `skills/` | 4 web-review skills (phone-check, before-after-board, public-copy-gate, cold-reader-panel) |
| `config/CLAUDE.md.template` | Global rules template — customize with your projects |
| `config/settings.json.template` | Hook wiring template — substitute `$HOME` with your actual path |
| `vault/` | Knowledge base structure: meta notes + project note template |
| `zshrc-snippet.zsh` | Shell aliases, git shortcuts, and `cheat` reference function |
| `README.md` | Full setup guide — the authoritative reference |

---

## Installation Checklist

Work through these in order. Check off each step before moving to the next.

### Step 1 — Prerequisites
Verify tools are present:
```sh
python3 --version    # need 3.x
node --version       # need v22+
claude --version     # need Claude Code CLI
which black prettier # formatters for hooks
```

### Step 2 — Copy agents
```sh
mkdir -p ~/.claude/agents
cp agents/*.md ~/.claude/agents/
```

### Step 3 — Copy and enable hooks
```sh
mkdir -p ~/.claude/hooks
cp hooks/* ~/.claude/hooks/
chmod +x ~/.claude/hooks/*.sh ~/.claude/hooks/*.py
```

### Step 4 — Copy slash commands
```sh
mkdir -p ~/.claude/commands
cp commands/*.md ~/.claude/commands/
cp -R skills/* ~/.claude/skills/
```

### Step 5 — Configure settings.json
```sh
# Substitute $HOME with your actual home path
sed "s|\$HOME|$HOME|g" config/settings.json.template > ~/.claude/settings.json
```
Then verify it's valid JSON:
```sh
python3 -c "import json; json.load(open('$HOME/.claude/settings.json')); print('Valid')"
```

### Step 6 — Set up CLAUDE.md
```sh
cp config/CLAUDE.md.template ~/.claude/CLAUDE.md
# Edit it: fill in your projects, tech stack, and memory path
$EDITOR ~/.claude/CLAUDE.md
```

Placeholders to replace:
- `<PROJECT_NAME>` — your project names
- `<SHORT_DESCRIPTION>` — one-line project descriptions
- `<ABSOLUTE_PATH>` — absolute paths to your projects
- `<YOUR_USERNAME>` — your macOS username (run `echo $USER`)

### Step 7 — Add shell aliases
```sh
# Append to ~/.zshrc (review the file first, customize project aliases)
cat zshrc-snippet.zsh >> ~/.zshrc
source ~/.zshrc
```

### Step 8 — Wire GitHub MCP (optional)
```sh
mkdir -p ~/.github
echo "ghp_your_token_here" > ~/.github/token
chmod 600 ~/.github/token
claude mcp add github --token-file ~/.github/token
```

### Step 9 — Configure vault-inject (optional)
Create `~/.claude/projects.json` to tell `vault-inject.py` which projects to watch:
```json
{
  "vault": "/path/to/your/vault/projects",
  "projects_root": "/path/to/your/projects",
  "known": ["project-a", "project-b"]
}
```

### Step 10 — Verify everything
```sh
# Hooks executable?
ls -la ~/.claude/hooks/*.sh ~/.claude/hooks/*.py | head -5

# Settings valid?
python3 -c "import json; json.load(open('$HOME/.claude/settings.json')); print('Valid')"

# Global CLAUDE.md present?
test -f ~/.claude/CLAUDE.md && echo "Found"

# Memory directory?
mkdir -p ~/.claude/projects/-Users-$USER/memory
echo "Memory path: ~/.claude/projects/-Users-$USER/memory/"

# Smoke test
claude --print "say hello"
```

---

## What to Customize

After installation, the environment is generic. Make it yours:

1. **`~/.claude/CLAUDE.md`** — fill in your actual projects and stack
2. **`~/.claude/projects.json`** — list your projects for vault-inject auto-context
3. **`~/.zshrc`** — uncomment and rename project jump aliases
4. **`vault/projects/`** — copy `_template.md` for each of your projects
5. **`vault/meta/stack.md`** — update with your actual tech stack versions

---

## Updating This Repo

This repo is your environment's source of truth. When you improve a hook, add an agent, or update a slash command:

1. Edit the file here in `claude-load/`
2. Re-copy to `~/.claude/` (or use `cp` directly)
3. Commit and push — your history of environment evolution

---

## Reference

Full installation guide with explanations: `README.md`
