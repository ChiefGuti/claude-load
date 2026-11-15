---
name: before-after-board
description: Use when a site or UI change must be reviewed by looking, or when a redesign step needs before/after evidence: screenshots of chosen pages at 1440 and 390 px in light and dark, full-page, and one board image that puts before above after. Trigger phrases: "show me before and after", "screenshots of the change", "compare the redesign", "is it too long". Do not use for a quick one-viewport check (just screenshot it).
---

# Before/after board

The owner decides by looking, usually on a phone. Code gates (types, build, contrast) pass while a page is still too long or a card empty, so show renders.

## Steps
1. Capture "before" first, from the build that exists now (`main` or the live site), BEFORE editing: `node scripts/shots.mjs --base <url> --pages /,/about --out <dir>/before --full`. Output: `<slug>-<1440|390>-<light|dark>-<top|full>.png`. Add `--gl` when pages have WebGL (3D), otherwise the fallback image is shot.
2. Make the change, build, serve, then capture "after" into `<dir>/after` with the same pages.
3. Board per page: `HEIGHT=2150 scripts/board.sh <dir>/before <dir>/after <slug> <out.png> top` (use `full` and a larger HEIGHT for whole pages). Top row before, bottom row after, four columns: 1440 light, 1440 dark, 390 light, 390 dark.
4. LOOK at the images yourself before showing them. Report page height at 390 (phone-check prints it): "too long" must be a number.
5. Say where the files are. If the channel cannot attach files, give paths and a protected preview URL (`vercel deploy --yes`, never `--prod`).

## Notes
- Scripts use Chrome over CDP, no dependencies (Chrome at /Applications/Google Chrome.app). The 390 px shot uses device metrics, so it is a real 390 px viewport; plain `--window-size` is not.
- Scroll-reveal blocks are triggered by scrolling through the page before the full shot.
- Pair with `phone-check` for taps, overflow and text size.
