#!/usr/bin/env node
// Before/after screenshots over CDP, no dependencies.
//   node shots.mjs --base http://localhost:3400 --pages /,/projects --out DIR [--gl] [--full]
// Writes DIR/<slug>-<1440|390>-<light|dark>-<top|full>.png
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => {
  if (x.startsWith("--")) acc.push([x.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? true : all[i + 1]]);
  return acc;
}, []));
const base = String(a.base ?? "http://localhost:3400").replace(/\/$/, "");
const pages = String(a.pages ?? "/").split(",");
const out = a.out; if (!out) { console.error("need --out"); process.exit(2); }
mkdirSync(out, { recursive: true });
const port = 9400 + Math.floor(Math.random() * 100);
const prof = join(tmpdir(), `shots-${port}`);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  ...(a.gl ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu"]), "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 75 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {} }
if (!target) { chrome.kill(); console.error("no chrome"); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0; const waiting = new Map(); const events = [];
ws.addEventListener("message", ({ data }) => { const m = JSON.parse(data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else if (m.method) events.push(m.method); });
const send = (method, params = {}) => new Promise((res) => { const n = ++seq; waiting.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
const js = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send("Page.enable");
const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-"));
const cfgs = [{ w: 1440, h: 1000, mobile: false }, { w: 390, h: 844, mobile: true }];
for (const p of pages) for (const c of cfgs) for (const scheme of ["light", "dark"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: c.w, height: c.h, deviceScaleFactor: 1, mobile: c.mobile });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  events.length = 0;
  await send("Page.navigate", { url: base + p });
  for (let i = 0; i < 150 && !events.includes("Page.loadEventFired"); i++) await sleep(100);
  await sleep(1500);
  const name = `${slug(p)}-${c.w}-${scheme}`;
  const top = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(out, `${name}-top.png`), Buffer.from(top.result.data, "base64"));
  if (a.full) {
    // scroll through so scroll-reveal blocks arrive, then back to top
    await js(`(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=${c.h / 2}){scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}scrollTo(0,0);await new Promise(r=>setTimeout(r,900));})()`);
    const m = await send("Page.getLayoutMetrics");
    const H = Math.min(Math.ceil(m.result.cssContentSize.height), 14000);
    const full = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: c.w, height: H, scale: 1 } });
    writeFileSync(join(out, `${name}-full.png`), Buffer.from(full.result.data, "base64"));
  }
  console.log("ok", name);
}
chrome.kill();
