// dist-artifact を 1 枚の HTML にまとめる（成果物プレビュー用）
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2], out = process.argv[3];
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = [...html.matchAll(/href="\.\/(assets\/[^"]+\.css)"/g)].map((m) => fs.readFileSync(path.join(dir, m[1]), 'utf8')).join('\n');
const js = [...html.matchAll(/src="\.\/(assets\/[^"]+\.js)"/g)].map((m) => fs.readFileSync(path.join(dir, m[1]), 'utf8')).join('\n');
const page = `<title>東大寺南大門 デジタルツイン</title>
<style>
:root { color-scheme: light; }
html, body { height: 100%; }
body { background: #f6f5f2; }
${css}
</style>
<div id="root"></div>
<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>
`;
fs.writeFileSync(out, page);
console.log('wrote', out, (page.length / 1e6).toFixed(2), 'MB');
