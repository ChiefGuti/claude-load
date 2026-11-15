---
name: phone-check
description: Use when checking how a live website behaves on a phone - mobile layout, sideways scrolling, tap target size, small text, one h1 per page, or keyboard access to a mobile menu or dialog - including Vercel preview deployments behind deployment protection, and when verifying a web fix before or after a deploy.
---

# Phone check

## Overview
One command renders every page of a live site at 390x844 (mobile, touch) in headless Chrome over the DevTools Protocol and reports what a phone user hits. Evidence from a real render beats reading CSS.

## Quick reference

```bash
node ~/.claude/skills/phone-check/scripts/phone-check.mjs --base https://site.example
```

| Option | Use |
|---|---|
| `--pages /,/shop` | Only these paths (default: all of `/sitemap.xml`, host rewritten to `--base`) |
| `--max 30` | Cap on sitemap pages (default 20) |
| `--shots 3` | Screenshots of the first N pages (default 3) |
| `--bypass-keychain SERVICE` | Vercel protection bypass secret from the macOS Keychain (or set `VERCEL_AUTOMATION_BYPASS_SECRET`) |
| `--no-dialog` | Skip the menu keyboard test |
| `--out DIR` | Where `report.json` and screenshots go (default: a temp dir, printed at the end) |

Output: a per-page table, the menu test result, then `PASS` or a `FAIL` list. Details per page are in `report.json`.

## What it checks
- Sideways scroll (content wider than 390 px outside a scroll container)
- Visible `h1` count per page
- Tap targets: under 24 px fails (WCAG 2.5.8); under 44 px is counted. Height is measured by hit-testing, so padding and `::after` tap areas count. Only sentence links inside `<p>` are exempt, and links in lists (such as footers) are included.
- Text under 12 px fails; text under 15 px is counted
- Menu dialog: opens with Enter, has a name, keeps Tab inside, closes on Escape and returns focus to its button

## Common mistakes
| Mistake | Fix |
|---|---|
| `chrome --headless --window-size=390,...` screenshots | These lay out wider than 390 px and look clipped. Use this script, which sets device metrics. |
| Clicking the menu button from script, then testing focus return | A scripted `.click()` never focuses the button; the script focuses it and presses Enter |
| Checking a Vercel preview without a bypass | It returns an SSO redirect. Pass `--bypass-keychain` |
| Reporting "passes" from the local dev server | Run it on the deployed URL once the deploy is done |
