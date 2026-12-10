// count71r.js — 検査書 audit/STATIONMAP-KOJO-v071-reasoning.md の表から、判定・言い過ぎの向き・W の直り方を数える。
// 使い方：node count71r.js > count71r.md   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const A = fs.readFileSync(path.join(__dirname, '..', '..', 'audit', 'STATIONMAP-KOJO-v071-reasoning.md'), 'utf8').split('\n');
const cells = l => l.split('|').slice(1, -1).map(c => c.trim());
const R = A.filter(l => /^\| R\d+ \|/.test(l)).map(cells);
const W = A.filter(l => /^\| W\d+ \| (直った|一部|直っていない) \|/.test(l)).map(cells);
const out = []; const p = x => out.push(x);
const tally = (rows, i) => rows.reduce((o, r) => ((o[r[i]] = (o[r[i]] || 0) + 1), o), {});
p('# count71r（検査書の表の数え。`node count71r.js`）');
p(`- 結論の行（R）：${R.length}・番号の重なり ${R.length - new Set(R.map(r => r[0])).size}`);
p(`- 判定：${Object.entries(tally(R, 3)).map(([k, v]) => `${k} ${v}`).join('・')}`);
p(`- 言い過ぎの向き：${Object.entries(tally(R, 4)).map(([k, v]) => `${k} ${v}`).join('・')}`);
for (const d of ['楽観', '悲観']) p(`  - ${d}の行：${R.filter(r => r[4] === d).map(r => r[0]).join('・')}`);
const ng = R.filter(r => r[3] === '言えない');
p(`- 「言えない」で「言うために要るもの」が空か「—」の行：${ng.filter(r => !r[6] || r[6] === '—').map(r => r[0]).join('・') || 'なし'}（言えない ${ng.length} 行）`);
const lim = R.filter(r => r[3] === '範囲を限れば言える');
p(`- 「範囲を限れば言える」で「言うために要るもの」が「—」の行：${lim.filter(r => r[6] === '—').map(r => r[0]).join('・') || 'なし'}`);
p(`- W の行：${W.length}・抜けた番号 ${[...Array(38).keys()].map(i => 'W' + (i + 1)).filter(w => !W.some(r => r[0] === w)).join('・') || 'なし'}`);
p(`- W の判定：${Object.entries(tally(W, 1)).map(([k, v]) => `${k} ${v}`).join('・')}`);
p(`  - 一部の行：${W.filter(r => r[1] === '一部').map(r => r[0]).join('・')}`);
console.log(out.join('\n'));
