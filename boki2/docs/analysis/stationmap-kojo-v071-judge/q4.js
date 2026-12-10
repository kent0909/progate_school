// q4.js — K32：暗記 (i) の M の当たりと基準（KO2 の M 以外の6属性の中央）の差を、57行で数える（PLAN 12.9・13.1 の文から）。node q4.js > q4.md
'use strict';
const fs = require('fs'), path = require('path');
const OUT7 = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7');
const TI = ['214', '45', '65', '79'], TL = { 214: '2', 45: '4.5', 65: '6.5', 79: '7.9' };
const cache = {};
function row(set, t, o) {
  const k = `${set}|${t}|${o}`; if (cache[k]) return cache[k];
  const txt = fs.readFileSync(path.join(OUT7, `${set}_s${t}_so${o}.txt`), 'utf8');
  const s7 = JSON.parse(txt.slice(txt.indexOf('\nSUMMARY7 ') + 10).split('\n')[0]);
  return (cache[k] = { cnt: [...s7.top30].map(c => parseInt(c, 36)), grp: s7.grp });
}
// 属性 a の当たり：seed 6 で上位30% の世界の数が多い2か所（同じ数は全部の取り方）→ seed 18〜54 の (2か所の数の和)÷24 の平均。[最小, 最大]
function memo(set, t, a) {
  const r6 = row(set, t, 6); const idx = r6.grp.split('').map((g, i) => [g, i]).filter(x => x[0] === a).map(x => x[1]);
  const v = idx.map(i => [i, r6.cnt[i]]).sort((x, y) => y[1] - x[1]);
  const sec = v[1][1], fixed = v.filter(x => x[1] > sec).map(x => x[0]), tie = v.filter(x => x[1] === sec).map(x => x[0]);
  const picks = []; const need = 2 - fixed.length;
  const comb = (st, cur) => { if (cur.length === need) { picks.push([...fixed, ...cur]); return; } for (let i = st; i < tie.length; i++) comb(i + 1, [...cur, tie[i]]); };
  comb(0, []);
  const hs = picks.map(p => { let h = 0; for (const o of [18, 30, 42, 54]) for (const i of p) h += row(set, t, o).cnt[i]; return 100 * h / 96; });
  return [Math.min(...hs), Math.max(...hs)];
}
const mid = r => (r[0] + r[1]) / 2;
const med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const ATT = ['w', 'o', 's', 't', 'j', 'h'];
const V = [...new Set(fs.readdirSync(OUT7).filter(f => /^V_.*_s79_so6\.txt$/.test(f)).map(f => f.replace(/_s79_so6\.txt$/, '')))];
const rows = ['KO2', 'mJ1', 'm1r', 'm2r', 'm1m2r', 'P3a', 'P3b', 'P4a', 'P4b', ...V, 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', ...['C', 'F', 'P', 'R', 'X'].flatMap(x => ['mJo_' + x, 'mJx_' + x])];
const base = {}; for (const t of TI) base[t] = med(ATT.map(a => mid(memo('KO2', t, a))));
console.log('# q4（判定役。K32）');
console.log(`- 行 ${rows.length}（V_ ${V.length}）・基準（KO2、6属性の中央）：${TI.map(t => TL[t] + ' ' + base[t].toFixed(1)).join('・')}`);
let neg = 0; const pos = [];
for (const s of rows) { const d = TI.map(t => mid(memo(s, t, 'm')) - base[t]); const p = TI.filter((t, i) => d[i] > 0); if (p.length) pos.push(`${s}（${p.map(t => TL[t]).join(',')}）`); else neg++; }
console.log(`- 4つとも0以下 ${neg}・正が1つ以上 ${pos.length}：${pos.join('・')}`);
console.log(`- mJ1 の M：${TI.map(t => memo('mJ1', t, 'm').map(x => Math.round(x)).join('〜')).join('・')}`);
