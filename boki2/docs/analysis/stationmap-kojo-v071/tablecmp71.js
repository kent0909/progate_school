// tablecmp71.js — 自分の当てはめ（lib71.js）を、設計書 0v7.5 の表（○△× の升）と突き合わせる。
// 目的は「自分の当てはめが同じ決まりを書けているか」の確かめ。設計書の升を答えとして使うのではない。
// 使い方：node tablecmp71.js > tablecmp71.md
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib71.js');
const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
// 0v7.5 の表は「| 候補 | 元の地図・較正の形」で始まる見出しの次の次の行から、空行まで
const h = doc.findIndex(l => l.startsWith('| 候補 | 元の地図・較正の形'));
const rows = [];
for (let i = h + 2; i < doc.length && doc[i].startsWith('|'); i++) rows.push({ line: i + 1, c: doc[i].split('|').slice(1, -1).map(x => x.trim()) });
const setName = n => (/^(A_|B_|C\d|X_)/.test(n) ? 'V_' + n : n);
const forms = n => { const s = setName(n); return [s, 'F_' + s, n === 'KO2' ? 'T_KO2' : 'T_' + s, 'F_T_' + s]; };
let same = 0, diff = 0; const diffs = [];
for (const r of rows) {
  const fm = forms(r.c[0]);
  for (let f = 0; f < 4; f++) {
    const docCells = r.c[1 + f];
    if (docCells === '—') { if (L.has(fm[f]) && !(r.c[0] === 'KO2')) { diffs.push(`${r.line} ${r.c[0]} 形${f}：設計書は — だが出力がある`); } continue; }
    const parts = docCells.split('｜');
    const want = [['T', 'top'], ['T', 'pos'], ['A', 'top'], ['A', 'pos']];
    parts.forEach((p, j) => {
      const mine = L.MODES.map(m => L.cell(fm[f], want[j][0], want[j][1], m)).join('/');
      if (p === '—') return;
      if (mine === p) same++; else { diff++; diffs.push(`${r.line} ${r.c[0]} 形${f} ${want[j].join('')}：設計書 ${p}／自分 ${mine}`); }
    });
  }
  // B の列（上位の読み。4形）
  const bp = r.c[5].split('｜');
  bp.forEach((p, f) => {
    if (p === '—') return;
    const mine = L.MODES.map(m => L.cell(fm[f], 'B', 'top', m)).join('/');
    if (mine === p) same++; else { diff++; diffs.push(`${r.line} ${r.c[0]} B 形${f}：設計書 ${p}／自分 ${mine}`); }
  });
}
console.log('# 自分の当てはめと設計書 0v7.5 の表の突き合わせ（tablecmp71.js）');
console.log(`- 表の行 ${rows.length}（設計書 ${rows[0].line}〜${rows[rows.length - 1].line}行）`);
console.log(`- 升（⑬ 3通りをまとめた1升）：一致 ${same}・違い ${diff}`);
for (const d of diffs) console.log('  - ' + d);
