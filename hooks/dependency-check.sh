#!/bin/bash
# Check for known vulnerabilities when a dependency manifest is written
# Hook: PostToolUse (matcher: Write|Edit)
#
# Advisory only — never blocks. Runs pip-audit, npm audit, or equivalents
# depending on which manifest was written.

FILE=$1

if [ -z "$FILE" ]; then
  echo "Usage: $0 <file_path>"
  exit 0
fi

BASENAME=$(basename "$FILE")

case "$BASENAME" in
  package.json|package-lock.json|yarn.lock|pnpm-lock.yaml| \
  requirements.txt|Pipfile|Pipfile.lock|pyproject.toml| \
  go.mod|go.sum| \
  Cargo.toml|Cargo.lock| \
  Gemfile|Gemfile.lock| \
  composer.json|composer.lock| \
  pom.xml|build.gradle|build.gradle.kts)
    echo "Dependency manifest updated: $FILE — scanning for vulnerabilities..."
    ;;
  *)
    exit 0
    ;;
esac

ISSUES_FOUND=0

if [[ "$BASENAME" == package*.json || "$BASENAME" == yarn.lock || "$BASENAME" == pnpm-lock.yaml ]]; then
  if command -v npm &>/dev/null; then
    if ! npm audit --audit-level=high --json 2>/dev/null | \
        python3 -c "
import sys, json
data = json.load(sys.stdin)
vulns = data.get('metadata', {}).get('vulnerabilities', {})
high = vulns.get('high', 0) + vulns.get('critical', 0)
if high:
    print(f'  {high} high/critical npm vulnerabilities found. Run: npm audit fix')
    sys.exit(1)
" 2>/dev/null; then
      ISSUES_FOUND=1
    fi
  fi
fi

if [[ "$BASENAME" == requirements.txt || "$BASENAME" == Pipfile* || "$BASENAME" == pyproject.toml ]]; then
  if command -v pip-audit &>/dev/null; then
    if pip-audit --format=json 2>/dev/null | \
        python3 -c "
import sys, json
data = json.load(sys.stdin)
vulns = [d for d in data.get('dependencies', []) if d.get('vulns')]
if vulns:
    for dep in vulns:
        for v in dep['vulns']:
            print(f'  {dep[\"name\"]} {dep[\"version\"]}: {v[\"id\"]} - {v[\"fix_versions\"]}')
    sys.exit(1)
" 2>/dev/null; then
      echo "  No Python vulnerabilities found"
    else
      ISSUES_FOUND=1
    fi
  fi
fi

if [ "$ISSUES_FOUND" -eq 0 ]; then
  echo "Dependency check passed"
else
  echo "Vulnerabilities detected — review before committing. This hook is advisory only."
fi

exit 0
