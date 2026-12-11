// cmpr71.js — 自分の数（lib71.js）を、論証の検査役の chk7r.md 2章の表と突き合わせる（検査役の数を写さずに比べる）
// 使い方：node cmpr71.js > cmpr71.md
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib71.js');
const md = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-v07-reasoning', 'chk7r.md'), 'utf8').split('\n');
const a = md.findIndex(l => l.startsWith('## 2.')), b = md.findIndex((l, i) => i > a && l.startsWith('## 3.'));
const rows = md.slice(a, b).filter(l => /^\| [^-候]/.test(l)).map(l => l.split('|').slice(1, -1).map(x => x.trim()));
const setName = n => (/^(A_|B_|C\d|X_)/.test(n) ? 'V_' + n : n);
const forms = s => [s, 'F_' + s, (s === 'KO2' ? 'T_KO2' : 'T_' + s), 'F_T_' + s];
const f = v => (v == null ? '—' : String(v));
let same = 0, diff = 0; const out = [];
for (const r of rows) {
  const s = setName(r[0]), fm = forms(s);
  const mine = [
    fm.map(x => f(L.passCount(x, ['T', 'A', 'B']))).join('・'),
    fm.map(x => f(L.passCount(x, ['T', 'A']))).join('・'),
    fm.map(x => f(L.passCount(x, ['A']))).join('・'),
    fm.map(x => f(L.passCount(x, ['T']))).join('・'),
    f(L.passCount('T_' + s, ['A'])),
    f(L.passCount('T_' + s, ['A'], ['top'])),
  ];
  mine.forEach((m, i) => { if (m === r[i + 1]) same++; else { diff++; out.push(`${r[0]} 列${i + 1}：検査役 ${r[i + 1]}／自分 ${m}`); } });
}
console.log('# chk7r.md 2章との突き合わせ（cmpr71.js）');
console.log(`- 行 ${rows.length}・升 ${same + diff}：一致 ${same}・違い ${diff}`);
for (const o of out) console.log('  - ' + o);
