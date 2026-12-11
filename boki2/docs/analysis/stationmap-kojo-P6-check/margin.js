// margin.js — B2（T_mJx_P）と比べる組の「線からの余白」を20列で見る（T・A の上位、書き手のまま）。
// 列＝段の比4×seed5。four() の ⑪k・⑪m・H1m・H2m の ○ と、M の上位30% の数・壊れ。
// 使い方：node margin.js > margin.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const out = []; const p = s => out.push(s);
p('# margin（P6 の論証の検査役の台本 margin.js の出力）');
for (const s of ['T_mJx_P', 'T_mJ1', 'T_V_A_m8_mid', 'T_V_C3_m4r07_m8k05', 'T_mJx_R']) {
  p(`## ${s}`);
  for (const X of ['T', 'A']) {
    const rows = [];
    let fk = 0, fm = 0, f1 = 0, f2 = 0, br = 0, mt = [];
    for (const t of L.TIERS) for (const sd of L.SEEDS) {
      const r = L.row(s, t, sd); const q = L.four(r, X, 'top');
      if (!q.k) fk++; if (!q.m) fm++; if (!q.h1) f1++; if (!q.h2) f2++;
      const b = L.brokeList2(s, t, sd, X, 'w'); if (b.length) br++;
      mt.push(r.rd[X].mTop);
      rows.push(`${L.TNAME[t]}/${sd}:${r.rd[X].mTop}${q.m ? '' : '(⑪m×)'}${q.h1 ? '' : '(H1m×)'}${q.h2 ? '' : '(H2m×)'}${q.k ? '' : '(⑪k×)'}${b.length ? '(壊れ' + b.join('') + ')' : ''}`);
    }
    p(`- ${X}：×の列 ⑪k ${fk}・⑪m ${fm}・H1m ${f1}・H2m ${f2}・壊れのある列 ${br}（20列）｜M の上位30% 最小 ${Math.min(...mt)}・最大 ${Math.max(...mt)}`);
    p(`  - ${rows.join(' ')}`);
  }
}
console.log(out.join('\n'));
