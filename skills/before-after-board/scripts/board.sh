#!/bin/zsh
# usage: board.sh <before-dir> <after-dir> <page-slug> <out.png> [top|full]
B=$1; A=$2; P=$3; OUT=$4; KIND=${5:-top}
H=$(mktemp -d)/board.html
cat > $H <<HTML
<!doctype html><meta charset=utf-8>
<style>
body{margin:0;background:#1d1d1f;color:#fff;font:600 18px system-ui;padding:20px;width:2400px}
.g{display:grid;grid-template-columns:1fr 1fr 390px 390px;gap:16px;align-items:start;margin-bottom:28px}
h3{margin:0 0 8px;font-size:16px;opacity:.8}
img{width:100%;display:block;border:1px solid #555}
</style>
<h3 style="font-size:22px;opacity:1">${P} · ${KIND} · BEFORE (top row) vs AFTER (bottom row)</h3>
<div class=g>
<div><h3>1440 light</h3><img src="file://$B/${P}-1440-light-${KIND}.png"></div>
<div><h3>1440 dark</h3><img src="file://$B/${P}-1440-dark-${KIND}.png"></div>
<div><h3>390 light</h3><img src="file://$B/${P}-390-light-${KIND}.png"></div>
<div><h3>390 dark</h3><img src="file://$B/${P}-390-dark-${KIND}.png"></div>
</div>
<div class=g>
<div><h3>1440 light</h3><img src="file://$A/${P}-1440-light-${KIND}.png"></div>
<div><h3>1440 dark</h3><img src="file://$A/${P}-1440-dark-${KIND}.png"></div>
<div><h3>390 light</h3><img src="file://$A/${P}-390-light-${KIND}.png"></div>
<div><h3>390 dark</h3><img src="file://$A/${P}-390-dark-${KIND}.png"></div>
</div>
HTML
HEIGHT=${HEIGHT:-2300}
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=2440,$HEIGHT --screenshot="$OUT" "file://$H" 2>&1 | grep written
