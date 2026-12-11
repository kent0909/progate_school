// cite.js — 問い3：0v71 章の引用〈略名:行「語句」〉を全部見て、語句が引いた行にあるかを数え、乱数で40個を抜いて引いた行を並べる。
// 使い方：node cite.js > cite.md   （抜いた40個は、判定書 3章で1つずつ読んで「主張を支えるか」を判定した）
'use strict';
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', '..'), R = path.join(D, '..');
const F = {
  F71: 'analysis/stationmap-kojo-v071/facts71.md', F71b: 'analysis/stationmap-kojo-v071/facts71b.md', S71: 'analysis/stationmap-kojo-v071/stfix71.md',
  C71: 'analysis/stationmap-kojo-v071/cmpr71.md', TC71: 'analysis/stationmap-kojo-v071/tablecmp71.md', A71: 'analysis/stationmap-kojo-v071/AFTER71.md',
  OW: 'OWNER-WORDS.md', PX: 'analysis/stationmap-kojo-v06-reasoning/PLAN-x.md', PA: 'analysis/stationmap-kojo-draft/PLAN-after.md',
  N38: '../research/notes/web/kojo7/santatsu-295259.md', N37: '../research/notes/web/kojo7/utokyo-a37582.md', Q: 'QUALITY.md', CL: '../../CLAUDE.md',
};
const L = {}; const lines = k => (L[k] = L[k] || fs.readFileSync(path.join(D, F[k]), 'utf8').split('\n'));
const doc = fs.readFileSync(path.join(D, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const a = doc.findIndex(l => /^## 0v71\. /.test(l)), b = doc.findIndex(l => /^## 0v7\. /.test(l));
const C = [];
for (let i = a; i < b; i++) for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) C.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] });
// 語句の照合：表の「｜」は元の「|」（前後の空白は無視）
const plain = s => s.replace(/[|｜]/g, '|').replace(/\s+/g, '');
let miss = 0, miss1 = 0; const bad = [];
for (const c of C) {
  const ls = lines(c.f); const ln = ls[c.n - 1] || '';
  c.line = ln; c.ok = plain(ln).includes(plain(c.q));
  if (!c.ok) { miss++; const near = ls.findIndex(x => plain(x).includes(plain(c.q))); bad.push(`${c.at} ${c.f}:${c.n} 「${c.q}」→ ${near >= 0 ? '別の行 ' + (near + 1) : 'ファイルにない'}`); }
}
console.log('# cite（判定役。`node cite.js > cite.md`）');
console.log(`- 0v71 章 ${a + 1}〜${b} 行・引用 ${C.length}・語句が引いた行にない ${miss}`);
if (bad.length) console.log(bad.map(x => '  - ' + x).join('\n'));
const cnt = {}; for (const c of C) cnt[c.f] = (cnt[c.f] || 0) + 1;
console.log(`- 略名ごと：${Object.entries(cnt).map(([k, v]) => k + ' ' + v).join('・')}`);
// 乱数（線形合同法、種 20261210）で40個
let s = 20261210; const rnd = () => (s = (1103515245 * s + 12345) % 2147483648) / 2147483648;
const idx = C.map((c, i) => [rnd(), i]).sort((x, y) => x[0] - y[0]).slice(0, 40).map(x => x[1]).sort((x, y) => x - y);
console.log('\n## 抜いた40個（設計書の行・引用・引いた行の中身）');
for (const i of idx) { const c = C[i]; console.log(`- [${i + 1}] 設計書 ${c.at}｜${c.f}:${c.n}「${c.q}」\n  - 引いた行：${c.line.slice(0, 300)}`); }
