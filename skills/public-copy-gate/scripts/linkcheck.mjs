const base = 'http://localhost:3400';
const xml = await (await fetch(base + '/sitemap.xml')).text();
const pages = [...new Set([...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => new URL(m[1]).pathname))].filter(p => !p.startsWith('/directions'));
const links = new Map(); // href -> Set(pages)
for (const p of pages) {
  const html = await (await fetch(base + p)).text();
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    let h = m[1].replace(/&amp;/g, '&');
    if (h.startsWith('#') || h.startsWith('mailto:')) continue;
    if (!links.has(h)) links.set(h, new Set());
    links.get(h).add(p);
  }
}
const bad = [];
const ua = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' };
await Promise.all([...links.keys()].map(async h => {
  const url = h.startsWith('/') ? base + h : h;
  let status;
  try {
    const r = await fetch(url, { headers: ua, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    status = r.status;
    if (h.startsWith('/') && h.includes('#') && r.ok) {
      const id = h.split('#')[1]; const t = await r.text();
      if (!t.includes(`id="${id}"`)) status = 'missing #' + id;
    }
  } catch (e) { status = 'ERR ' + (e.cause?.code || e.name); }
  if (status !== 200) bad.push({ h, status, on: [...links.get(h)].slice(0, 4) });
}));
console.log(pages.length, 'pages,', links.size, 'unique links,', bad.length, 'not 200');
for (const b of bad.sort((a, b) => String(a.status).localeCompare(String(b.status)))) console.log(b.status, b.h, '<-', b.on.join(' '));
