# ── claude-load: zshrc snippet ──────────────────────────────────────────────
# Paste these into your ~/.zshrc after oh-my-zsh and nvm initialization.
# Replace <YOUR_PROJECT_*> with your actual project names and paths.
# Then run: source ~/.zshrc

# ── NVM (Node Version Manager) ──────────────────────────────────────────────
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ]          && source "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && source "$NVM_DIR/bash_completion"

# ── Environment variables ────────────────────────────────────────────────────
export GITHUB_TOKEN=$(cat ~/.github/token 2>/dev/null)

# ── Project jump aliases — customize these ──────────────────────────────────
alias proj="cd $HOME/Documents/Projects"
# alias <YOUR_ALIAS>="cd $HOME/Documents/Projects/<YOUR_PROJECT>"
# alias <YOUR_ALIAS>="cd $HOME/Documents/Projects/<YOUR_PROJECT>"

# ── Knowledge vault ──────────────────────────────────────────────────────────
alias vault="open -a Obsidian $HOME/Documents/Obsidian/ClaudeVault"
alias vaultcd="cd $HOME/Documents/Obsidian/ClaudeVault"

# ── claude-load repo ─────────────────────────────────────────────────────────
alias claudeload="cd $HOME/Documents/Projects/claude-load"

# ── File & directory ─────────────────────────────────────────────────────────
alias ll="ls -lah"
alias la="ls -A"
alias l="ls -CF"
alias ..="cd .."
alias ...="cd ../.."

# ── Development tools ─────────────────────────────────────────────────────────
alias py="python3"
alias activate="source venv/bin/activate"
alias cc="claude"                                       # default model: Opus (via settings.json)
alias ccopus="claude --model claude-opus-4-7"
alias ccsonnet="claude --model claude-sonnet-4-6"
alias cls="clear"
alias ports="lsof -iTCP -sTCP:LISTEN -n -P"
alias editzsh="$EDITOR ~/.zshrc"
alias reloadzsh="source ~/.zshrc"
alias brewup="brew update && brew upgrade && brew cleanup"

# ── Git ───────────────────────────────────────────────────────────────────────
alias gs="git status"
alias ga="git add ."
alias gc="git commit -m"
alias gp="git push"
alias gl="git pull"
alias gco="git checkout"
alias gb="git branch"
alias gd="git diff"
alias gst="git stash"
alias glog="git log --oneline --graph --decorate --all"

# ── Functions ─────────────────────────────────────────────────────────────────
mkcd()   { mkdir -p "$1" && cd "$1"; }
runapp() { [[ -f venv/bin/activate ]] && source venv/bin/activate; streamlit run "${1:-app.py}" --server.headless true; }
runapi() { [[ -f venv/bin/activate ]] && source venv/bin/activate; uvicorn "${1:-api.main:app}" --reload; }

cheat() {
  local r=$'\033[0m' b=$'\033[1m' d=$'\033[2m'
  local c=$'\033[36m' y=$'\033[33m' g=$'\033[32m'

  _cs() { printf "\n  ${b}${c}── %s %s${r}\n\n" "$1" "$(printf '─%.0s' {1..50})" | cut -c1-60; }
  _cl() { printf "  ${y}%-24s${r}${d}%s${r}\n" "$1" "$2"; }
  _ch() { printf "  ${g}%-24s${r}${d}%s${r}\n" "$1" "$2"; }

  printf "\n  ${b}${c}CHEAT SHEET${r}  ${d}— type 'cheat' anytime${r}\n"

  _cs "Shell — projects"
  _cl "proj"              "cd ~/Documents/Projects"
  _cl "vault / vaultcd"   "open Obsidian vault / cd into it"
  _cl "claudeload"        "cd ~/Documents/Projects/claude-load"
  _cl "runapp [file]"     "activate venv + streamlit run app.py"
  _cl "runapi [module]"   "activate venv + uvicorn api.main:app --reload"
  _cl "activate"          "source venv/bin/activate"
  _cl "mkcd <dir>"        "mkdir -p + cd in one step"
  _cl "ports"             "show all listening TCP ports"

  _cs "Shell — aliases"
  _cl "cc"                "claude  (Opus 4.7 default)"
  _cl "ccopus"            "claude --model claude-opus-4-7"
  _cl "ccsonnet"          "claude --model claude-sonnet-4-6"
  _cl "py"                "python3"
  _cl "ll / la / l"       "ls -lah / ls -A / ls -CF"
  _cl "cls"               "clear"
  _cl "brewup"            "brew update + upgrade + cleanup"
  _cl "editzsh"           "edit ~/.zshrc"
  _cl "reloadzsh"         "source ~/.zshrc"

  _cs "Git shortcuts"
  _cl "gs / ga / gc"      "status / add . / commit -m"
  _cl "gp / gl"           "push / pull"
  _cl "gco / gb / gd"     "checkout / branch / diff"
  _cl "gst / glog"        "stash / log graph"

  _cs "Claude Code — slash commands"
  _ch "/commit"           "stage + conventional commit"
  _ch "/wrap-up"          "end session: review + memory update"
  _ch "/optimize"         "profile code and suggest improvements"
  _ch "/pr"               "create structured GitHub PR"
  _ch "/push-all"         "add + commit + push in one shot"
  _ch "/ultrathink <q>"   "force extended thinking"
  _ch "/unit-test-expand" "expand pytest coverage"
  _ch "/doc-refactor"     "refactor docs for clarity"

  _cs "Claude Code — agents"
  _ch "code-reviewer"           "style, logic, maintainability"
  _ch "secure-reviewer"         "secrets, injection, auth"
  _ch "debugger"                "diagnose bugs from stack traces"
  _ch "performance-optimizer"   "slow paths, N+1, memory"
  _ch "test-engineer"           "write unit + integration tests"
  _ch "implementation-agent"    "build a feature from a spec"
  _ch "documentation-writer"    "READMEs, API docs, prose"

  printf "\n"
}
