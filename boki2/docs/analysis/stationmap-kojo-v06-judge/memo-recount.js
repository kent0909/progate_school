// 判定役：暗記 (ii)（PLAN.md 12.9）を自分で数え直す。書き手の memo6.js は使わない。
// 材料：out6 の SUMMARY6 の mDetail（M の候補地ごとの F・W・R・eat・osm500・day と、12の世界ごとの [上位30%, 開店の前のライバル, 見込みの客/日, 家賃, 利益]）
// (ii-1) 1つの値の大きい順／小さい順で世界ごとに2か所を選ぶ。向きと値は seed 6 で当たりのいちばん良いもの（同点は値の並び F,W,R,eat,osm500,day,n0,dem,rent・↑↓ の順で先のもの）
// (ii-2) 2つの値の順位の和の小さい順で2か所。組と向きは seed 6 でいちばん当たるもの
// (i) seed 6 の perM（12の世界で上位30%に入った数）の上2か所（同じ数なら12の世界の利益の和の大きい順）を、seed 18〜54 で選んだ当たり＝perM の和÷24
// 比べる：(ii-1)・(ii-2) の当たり（seed 18〜54 の平均）が (i) 以上の行の数と、差（ポイント）の中央
// 使い方：node memo-recount.js [fixed] > memo-recount.md（fixed：候補地ごとに決まった値だけ）
const fs = require('fs'); const path = require('path');
const D6 = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out6');
const FIXED = process.argv[2] === 'fixed';
const SP = ['s214', 's45', 's65', 's79']; const SO = [6, 18, 30, 42, 54];
const NAMES = FIXED ? ['F', 'W', 'R', 'eat', 'osm500', 'day'] : ['F', 'W', 'R', 'eat', 'osm500', 'day', 'n0', 'dem', 'rent'];
const val = (m, k, n) => (n === 'n0' ? m.w[k][1] : n === 'dem' ? m.w[k][2] : n === 'rent' ? m.w[k][3] : n === 'R' ? (m.R == null ? 0 : m.R) : m[n]);
const data = {};
for (const f of fs.readdirSync(D6)) {
  const mm = f.match(/^(.+)_(s214|s45|s65|s79)_so(\d+)\.txt$/); if (!mm || mm[1] === 'C5_K0') continue;
  const l = fs.readFileSync(path.join(D6, f), 'utf8').split('\n').find((x) => x.startsWith('SUMMARY6 ')); if (!l) continue;
  const s6 = JSON.parse(l.slice(9)); if (!s6.mDetail) continue;
  (data[mm[1]] = data[mm[1]] || {})[`${mm[2]}_${mm[3]}`] = s6.mDetail;
}
// 世界 k ごとに、点 score の大きい上2か所（同点は mDetail の並びで先）。当たり＝上位30%に入った割合
function hit(md, score) { let h = 0, n = 0; const K = md[0].w.length;
  for (let k = 0; k < K; k++) { const idx = md.map((_, i) => i); idx.sort((a, b) => { const d = score(b, k) - score(a, k); return d !== 0 ? d : a - b; });
    for (const i of idx.slice(0, 2)) { n++; if (md[i].w[k][0]) h++; } } return h / n; }
function ranks(md, n, dir) { const K = md[0].w.length; const R = [];
  for (let k = 0; k < K; k++) { const idx = md.map((_, i) => i); idx.sort((a, b) => { const d = dir * (val(md[b], k, n) - val(md[a], k, n)); return d !== 0 ? d : a - b; }); const r = []; idx.forEach((i, j) => (r[i] = j)); R.push(r); } return R; }
const rules1 = []; for (const n of NAMES) for (const d of [1, -1]) rules1.push({ name: n + (d > 0 ? '↑' : '↓'), mk: (md) => (i, k) => d * val(md[i], k, n) });
const rules2 = []; for (let a = 0; a < NAMES.length; a++) for (let b = a + 1; b < NAMES.length; b++) for (const da of [1, -1]) for (const db of [1, -1]) {
  rules2.push({ name: `${NAMES[a]}${da > 0 ? '↑' : '↓'}＋${NAMES[b]}${db > 0 ? '↑' : '↓'}`, mk: (md) => { const ra = ranks(md, NAMES[a], da), rb = ranks(md, NAMES[b], db); return (i, k) => -(ra[k][i] + rb[k][i]); } }); }
const med = (a) => { const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const rows = [];
for (const g of Object.keys(data).sort()) for (const s of SP) {
  const a = data[g][`${s}_6`]; const later = SO.slice(1).map((so) => data[g][`${s}_${so}`]).filter(Boolean); if (!a || later.length !== 4) continue;
  const pick = (rules) => { let best = null; for (const r of rules) { const h = hit(a, r.mk(a)); if (!best || h > best.h) best = { r, h }; } return best; };
  const b1 = pick(rules1), b2 = pick(rules2);
  const h1 = later.reduce((t, md) => t + hit(md, b1.r.mk(md)), 0) / 4 * 100;
  const h2 = later.reduce((t, md) => t + hit(md, b2.r.mk(md)), 0) / 4 * 100;
  const perM = (md) => md.map((m) => m.w.filter((x) => x[0]).length); const opSum = (m) => m.w.reduce((t, x) => t + x[4], 0);
  const p6 = perM(a); const two = a.map((m, i) => i).sort((x, y) => p6[y] - p6[x] || opSum(a[y]) - opSum(a[x])).slice(0, 2).map((i) => a[i].id);
  const hi = later.reduce((t, md) => { const pm = perM(md); return t + md.reduce((u, m, i) => u + (two.includes(m.id) ? pm[i] : 0), 0) / 24; }, 0) / 4 * 100;
  rows.push({ g, s, r1: b1.r.name, h1, r2: b2.r.name, h2, hi });
}
const ge = (x, y) => Math.round(x) >= Math.round(y);
const n1 = rows.filter((r) => ge(r.h1, r.hi)).length, n2 = rows.filter((r) => ge(r.h2, r.hi)).length;
const n1raw = rows.filter((r) => r.h1 >= r.hi - 1e-9).length, n2raw = rows.filter((r) => r.h2 >= r.hi - 1e-9).length;
const d1 = med(rows.map((r) => Math.round(r.h1) - Math.round(r.hi))), d2 = med(rows.map((r) => Math.round(r.h2) - Math.round(r.hi)));
const top1 = {}; for (const r of rows) { const v = r.r1.replace(/[↑↓]/, ''); top1[v] = (top1[v] || 0) + 1; }
console.log(`# 暗記 (ii) の数え直し（判定役、${FIXED ? '候補地ごとに決まった値だけ' : '全部の値'}）`);
console.log(`- 組 ${Object.keys(data).length}、行 ${rows.length}`);
console.log(`- (ii-1) が (i) 以上の行（% に丸めて比べる）：${n1}/${rows.length}（丸めずに比べる：${n1raw}）。差の中央（丸めた % の差）：${d1}`);
console.log(`- (ii-2) が (i) 以上の行（% に丸めて比べる）：${n2}/${rows.length}（丸めずに比べる：${n2raw}）。差の中央：${d2}`);
console.log(`- (ii-1) で選ばれた値（向きを除く）：${Object.entries(top1).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('・')}`);
console.log('');
console.log('| 組 | 段の比 | (ii-1) 規則 | 当たり | (ii-2) 規則 | 当たり | (i) |'); console.log('|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.g} | ${r.s} | ${r.r1} | ${Math.round(r.h1)}% | ${r.r2} | ${Math.round(r.h2)}% | ${Math.round(r.hi)}% |`);
