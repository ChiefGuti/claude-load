#!/usr/bin/env node
// Phone-size check of a live site over the Chrome DevTools Protocol. No dependencies.
//
//   node phone-check.mjs --base https://example.com [--pages /,/shop] [--max 20]
//        [--shots 3] [--out DIR] [--bypass-keychain SERVICE] [--no-dialog]
//
// Pages default to the site's /sitemap.xml (hosts rewritten to --base). A Vercel
// protection bypass secret comes from --bypass-keychain (macOS Keychain service
// name) or $VERCEL_AUTOMATION_BYPASS_SECRET; it is sent as a header, never printed.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? true : all[i + 1]]);
    return acc;
  }, []),
);
if (!args.base) {
  console.error("Usage: node phone-check.mjs --base <url> [--pages /a,/b] [--max 20] [--shots 3] [--out DIR] [--bypass-keychain SERVICE] [--no-dialog]");
  process.exit(2);
}
const base = String(args.base).replace(/\/$/, "");
const max = Number(args.max ?? 20);
const shotCount = Number(args.shots ?? 3);
const out = args.out ?? join(tmpdir(), "phone-check", `${new URL(base).host}-${Date.now()}`);
mkdirSync(out, { recursive: true });

let bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
if (args["bypass-keychain"]) {
  bypass = execFileSync("security", ["find-generic-password", "-s", String(args["bypass-keychain"]), "-w"], { encoding: "utf8" }).trim();
}
const headers = bypass ? { "x-vercel-protection-bypass": bypass, "x-vercel-set-bypass-cookie": "true" } : {};

async function pageList() {
  if (args.pages) return String(args.pages).split(",");
  try {
    const xml = await (await fetch(`${base}/sitemap.xml`, { headers })).text();
    const paths = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    if (paths.length) return [...new Set(paths)].slice(0, max);
  } catch {}
  return ["/"];
}

// --- Chrome over CDP ---------------------------------------------------------
const port = 9300 + Math.floor(Math.random() * 100);
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${join(out, ".profile")}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 75 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {}
}
if (!target) { chrome.kill(); console.error("Chrome did not start (set CHROME_PATH?)"); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const waiting = new Map();
const events = [];
ws.addEventListener("message", ({ data }) => {
  const m = JSON.parse(data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else if (m.method) events.push(m.method);
});
const send = (method, params = {}) => new Promise((res) => { const n = ++seq; waiting.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const key = async (key, code, keyCode, text) => {
  // Enter only activates a button when the key event carries its text.
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: keyCode, ...(text ? { text } : {}) });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode });
};
async function go(path) {
  events.length = 0;
  const nav = await send("Page.navigate", { url: base + path });
  for (let i = 0; i < 150 && !events.includes("Page.loadEventFired"); i++) await sleep(100);
  await sleep(1200);
  return nav.result?.errorText;
}

await send("Page.enable");
await send("Network.enable");
if (bypass) await send("Network.setExtraHTTPHeaders", { headers });
// --window-size alone lays pages out wider than asked; device metrics give a real 390 px viewport.
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });

// Runs in the page. Tap height is probed with elementFromPoint, so padding and
// ::before/::after hit areas count; only sentence links inside <p> are exempt (WCAG 2.5.8).
const probe = `(async () => {
  const vw = document.documentElement.clientWidth;
  const shown = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0; };
  const label = (el) => (el.getAttribute("aria-label") || el.textContent || el.value || el.getAttribute("placeholder") || "").trim().replace(/\\s+/g, " ").slice(0, 40);
  const clipped = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return true; } return false; };
  const overflow = [...document.querySelectorAll("body *")].filter((el) => shown(el) && el.getBoundingClientRect().right > vw + 1 && !clipped(el))
    .slice(0, 6).map((el) => ({ tag: el.tagName.toLowerCase(), text: label(el), right: Math.round(el.getBoundingClientRect().right) }));
  const controls = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button]")]
    .filter((el) => shown(el) && !el.closest("dialog:not([open])"))
    .filter((el) => !(el.tagName === "A" && getComputedStyle(el).display === "inline" && el.parentElement.closest("p")))
    .filter((el) => !(el.getBoundingClientRect().width <= 1));
  const tapHeight = async (el) => {
    el.scrollIntoView({ block: "center" }); await new Promise((r) => requestAnimationFrame(r));
    const r = el.getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 20); const hits = (y) => { const h = document.elementFromPoint(x, y); return h && (h === el || el.contains(h)); };
    let top = r.top + r.height / 2, bottom = top;
    while (top > r.top - 30 && hits(top - 1)) top -= 1;
    while (bottom < r.bottom + 30 && hits(bottom + 1)) bottom += 1;
    return Math.round(bottom - top) || Math.round(r.height);
  };
  const small = [];
  for (const el of controls) {
    const box = (el.closest("label") || el).getBoundingClientRect();
    if (box.height >= 44 && box.width >= 24) continue;
    const h = Math.max(Math.round(box.height), await tapHeight(el));
    if (h < 44 || box.width < 24) small.push({ tag: el.tagName.toLowerCase(), text: label(el), w: Math.round(box.width), h });
  }
  scrollTo(0, 0);
  const texts = [...document.querySelectorAll("p, span, li, dd, dt, a, label, small, figcaption, td, th, button")].filter((el) => shown(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  return { title: document.title, vw, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
    h1: [...document.querySelectorAll("h1")].filter(shown).length, overflow, controls: controls.length,
    under24: small.filter((c) => c.h < 24 || c.w < 24), under44: small.filter((c) => c.h >= 24 && c.w >= 24),
    textElements: texts.length, textUnder15: texts.filter((el) => px(el) < 15).length,
    textUnder12: texts.filter((el) => px(el) < 12).slice(0, 5).map((el) => ({ size: getComputedStyle(el).fontSize, text: label(el) })) };
})()`;

const report = { base, viewport: "390x844 mobile", pages: {}, dialog: null };
const paths = await pageList();
for (const [i, path] of paths.entries()) {
  let error = await go(path);
  const landed = error ? null : await js("location.host");
  // A protected deployment redirects to a login page; never measure that page as the site.
  if (landed && landed !== new URL(base).host) error = `redirected to ${landed}${bypass ? "" : " (protected deployment? pass --bypass-keychain)"}`;
  const r = error ? { error } : await js(probe);
  report.pages[path] = r ?? { error: "probe failed" };
  if (!error && i < shotCount) {
    const h = Math.min(r.height, 8000);
    const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h, scale: 0.5 } });
    writeFileSync(join(out, `page-${i}-${path.replace(/[^a-z0-9]+/gi, "_") || "home"}.png`), Buffer.from(shot.result.data, "base64"));
  }
}

// Keyboard test of the first menu/dialog trigger on the first page.
if (!args["no-dialog"] && !report.pages[paths[0]]?.error) {
  await go(paths[0]);
  const trigger = `[...document.querySelectorAll('button[aria-haspopup="dialog"], button[aria-haspopup="true"], button[aria-controls][aria-expanded]')].find((b) => b.getBoundingClientRect().width > 0)`;
  const found = await js(`!!(${trigger})`);
  if (found) {
    await js(`(${trigger}).focus()`);
    await key("Enter", "Enter", 13, "\r");
    await sleep(400);
    const openSel = `document.querySelector('dialog[open], [role="dialog"]:not([hidden]), [aria-modal="true"]')`;
    const opened = await js(`(() => { const d = ${openSel}; return d ? { name: d.getAttribute("aria-label") || (d.getAttribute("aria-labelledby") && document.getElementById(d.getAttribute("aria-labelledby"))?.textContent.trim()) || null, focusInside: d.contains(document.activeElement) } : null; })()`);
    const escapes = [];
    if (opened) {
      for (let i = 0; i < 25; i++) {
        await key("Tab", "Tab", 9);
        const where = await js(`(() => { const d = ${openSel}; const a = document.activeElement; return !d || d.contains(a) || a === document.body ? null : (a.getAttribute("aria-label") || a.textContent).trim().slice(0, 40); })()`);
        if (where) escapes.push(where);
      }
      await key("Escape", "Escape", 27);
      await sleep(300);
    }
    const closed = await js(`({ closed: !${openSel}, focusBack: document.activeElement === ${trigger} })`);
    report.dialog = { opened: !!opened, name: opened?.name ?? null, focusStartsInside: opened?.focusInside ?? false, focusEscapedTo: [...new Set(escapes)], ...closed };
  }
}

ws.close();
chrome.kill();
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));

// --- Summary ---------------------------------------------------------------------
const rows = Object.entries(report.pages);
const fail = [];
for (const [path, r] of rows) {
  if (r.error) { fail.push(`${path}: failed to load (${r.error})`); continue; }
  if (r.scrollWidth > r.vw || r.overflow.length) fail.push(`${path}: scrolls sideways (${r.overflow.map((o) => o.tag + ' "' + o.text + '"').join(", ")})`);
  if (r.h1 !== 1) fail.push(`${path}: ${r.h1} visible h1`);
  for (const c of r.under24) fail.push(`${path}: tap target ${c.w}x${c.h}px "${c.text}"`);
  for (const t of r.textUnder12) fail.push(`${path}: ${t.size} text "${t.text}"`);
}
const d = report.dialog;
if (d && (!d.opened || !d.name || d.focusEscapedTo.length || !d.closed || !d.focusBack)) {
  fail.push(`menu dialog: opened=${d.opened} name=${d.name} escapedTo=${JSON.stringify(d.focusEscapedTo)} closedOnEscape=${d.closed} focusBack=${d.focusBack}`);
}
console.log(`phone-check ${base} · ${rows.length} pages at 390x844`);
console.log("page | height | <44px taps | text <15px");
for (const [path, r] of rows) if (!r.error) console.log(`${path} | ${r.height} | ${r.under44.length + r.under24.length} | ${r.textUnder15}/${r.textElements}`);
console.log(d ? `menu dialog: ${JSON.stringify(d)}` : "menu dialog: none found");
console.log(fail.length ? `\nFAIL (${fail.length}):\n- ${fail.join("\n- ")}` : "\nPASS: no sideways scroll, one h1 per page, no tap target under 24px, no text under 12px, menu dialog OK");
console.log(`\nreport + screenshots: ${out}`);
