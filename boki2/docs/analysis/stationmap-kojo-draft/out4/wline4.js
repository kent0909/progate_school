// 版0.4（直しの担当、12/4。PLAN.md 10.2）：湾岸の検査の線 ⑪w・H1w の直しの4案（W0〜W3）を、SUMMARY3 のある出力の全部の列に当てる。どの案も選ばない。
// 使い方：node wline4.js > wline4.md（out3/・論証の検査役の out/・out4/ の全部の .txt を読む）
const fs = require('fs'), path = require('path');
const DIRS = [['out3', path.join(__dirname, '../out3')], ['検査役 out', path.join(__dirname, '../../stationmap-kojo-v03-reasoning/out')], ['out4', __dirname]];
const W = {
  W0: (n, w) => ({ a: w >= Math.max(2, Math.ceil(0.1 * n)), b: w <= Math.floor(n / 2), na: false }),
  W1: (n, w) => (n >= 4 ? W.W0(n, w) : { na: true }),
  W2: (n, w) => (n >= 2 ? { a: w >= 1, b: w <= Math.floor(n / 2), na: false } : { na: true }),
  W3: (n, w, hit) => (n >= 1 && hit != null ? { a: hit >= 10, b: hit <= 50, na: false } : { na: true }),
};
const f = (r) => (r.na ? '判定なし' : `${r.a ? '○' : '×'}${r.b ? '○' : '×'}`);
const both = (r) => (r.na ? 'na' : r.a && r.b ? 'ok' : 'ng');
const rows = []; let mism = 0;
for (const [lab, dir] of DIRS) { if (!fs.existsSync(dir)) continue;
  for (const fn of fs.readdirSync(dir).filter((x) => /\.txt$/.test(x) && !(dir === __dirname && /^(X1_|X2_|repro|summary)/.test(x))).sort()) { const t = fs.readFileSync(path.join(dir, fn), 'utf8'); const m = t.match(/^SUMMARY3 (.*)$/m); if (!m) continue;
    const s = JSON.parse(m[1]); const n = s.wN, w = s.wTop, hit = s.hitW; const r = Object.fromEntries(Object.keys(W).map((k) => [k, W[k](n, w, hit)]));
    const same = r.W0.a === s.wpass['⑪w'] && r.W0.b === s.wpass['H1w']; if (!same) mism++;
    rows.push({ lab, fn: fn.replace('.txt', ''), n, w, hit, r, same, h3: s.wpass['H3w'] }); } }
const P = (x) => console.log(x);
P('# 湾岸の検査の線の直しの4案（wline4.js。PLAN.md 10.2。案は選ばない）\n');
P('- W0＝版0.3 のまま（⑪w ≧ max(2,⌈0.1n⌉)・H1w ≦ ⌊n÷2⌋。n≦3 で同時に成り立たない）／W1＝n≧4 だけ W0／W2＝n≧2 で ⑪w ≧1・H1w ≦⌊n÷2⌋／W3＝hitW ≧10%・hitW ≦50%。');
P('- セルは「⑪w の○×・H1w の○×」。「判定なし」はその案で湾岸の数が足りない列。H3w は案によらない（参考に並べた）。');
P(`- 列の数 ${rows.length}（out3 ${rows.filter((x) => x.lab === 'out3').length}・検査役 out ${rows.filter((x) => x.lab === '検査役 out').length}・out4 ${rows.filter((x) => x.lab === 'out4').length}）。W0 の判定が SUMMARY3 の wpass と違う列：${mism}\n`);
P('## 1. 案ごとの数（⑪w と H1w の両方が○の列／どちらか×／判定なし）\n'); P('| 出どころ | 案 | 両方○ | どちらか× | 判定なし |'); P('|---|---|---|---|---|');
for (const lab of ['out3', '検査役 out', 'out4']) for (const k of Object.keys(W)) { const a = rows.filter((x) => x.lab === lab); if (!a.length) continue; const c = (v) => a.filter((x) => both(x.r[k]) === v).length; P(`| ${lab} | ${k} | ${c('ok')} | ${c('ng')} | ${c('na')} |`); }
P('\n## 2. W0 と比べて「両方○」が変わる列（全部）\n'); P('| 出どころ | 列 | n | w | hitW | W0 | W1 | W2 | W3 |'); P('|---|---|---|---|---|---|---|---|---|');
for (const x of rows) { const b0 = both(x.r.W0); if (['W1', 'W2', 'W3'].some((k) => both(x.r[k]) !== b0)) P(`| ${x.lab} | ${x.fn} | ${x.n} | ${x.w} | ${x.hit ?? '—'}% | ${f(x.r.W0)} | ${f(x.r.W1)} | ${f(x.r.W2)} | ${f(x.r.W3)} |`); }
P('\n## 3. 全部の列\n'); P('| 出どころ | 列 | n | w | hitW | W0 | W1 | W2 | W3 | H3w | W0 が wpass と同じ |'); P('|---|---|---|---|---|---|---|---|---|---|---|');
for (const x of rows) P(`| ${x.lab} | ${x.fn} | ${x.n} | ${x.w} | ${x.hit ?? '—'}% | ${f(x.r.W0)} | ${f(x.r.W1)} | ${f(x.r.W2)} | ${f(x.r.W3)} | ${x.h3 ? '○' : '×'} | ${x.same ? '同じ' : '違う'} |`);
