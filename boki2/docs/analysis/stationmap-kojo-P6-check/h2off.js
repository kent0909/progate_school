// h2off.js — 決定㊴ の「6-10 暗記を工場の町の合否から外す」を、暗記の線 H2m を外すと読んだときの ㉝ の残り。
// （㊴ の文が H2m の線まで外すのか、暗記の章だけを分けるのかは決定の文から読めないので、両方の数を出す）
// 使い方：node h2off.js > h2off.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const out = ['# h2off（P6 の論証の検査役の台本 h2off.js の出力）'];
for (const [nm, opt] of [['H2m そのまま', undefined], ['H2m を外す', { h2off: true }]]) for (const f of ['元較正', '元固定', '直較正', '直固定']) {
  const ss = sets.filter(s => form(s) === f);
  const v = ss.map(s => [s, L.pc2(s, ['T'], ['top', 'pos'], L.MODES, opt), L.pc2(s, ['A'], ['top', 'pos'], L.MODES, opt)]);
  const both = v.filter(x => x[1] === 6 && x[2] === 6).map(x => x[0]);
  out.push(`- ${nm}・${f}：T と A の両方 6/6 ＝ ${both.length}（${both.join('・') || 'なし'}）｜T 6/6 ${v.filter(x => x[1] === 6).length}・A 6/6 ${v.filter(x => x[2] === 6).length}`);
}
console.log(out.join('\n'));
