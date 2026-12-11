// tiers.js — 決定㉝ と ㊱（2.14 を合否に入れる）・㊳（勝ちすぎの線 9 をオーナーに聞く）の組み合わせで、
// 「T と A の両方」で残る組がどう変わるかを数える。読みは上位×書き手のまま（㉘・㉟ の文のとおり）と、facts72 の6升。
// 使い方：node tiers.js > tiers.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const FORMS = ['元較正', '元固定', '直較正', '直固定'];
const out = []; const p = s => out.push(s);
// 段の比の集合 need で通るか（cell2 の ○ は4つ全部、△ は通った段の比の名）
const passT = (c, need) => c === '○' || (c.startsWith('△') && need.every(t => c.slice(1).split(',').includes(t)));
const okSet = (s, X, rd, md, need, opt) => rd.every(r => md.every(m => passT(L.cell2(s, X, r, m, opt), need)));
const NEEDS = [['4つの段の比（2.14 込み。㊱）', ['2', '4.5', '6.5', '7.9']], ['2.14 を外した3つ', ['4.5', '6.5', '7.9']]];
const OPTS = [['線そのまま', undefined], ['J：勝ちすぎの線 H1m を外す', { h1max: 99 }], ['J＋暗記：H1m と H2m を外す', { h1max: 99, h2off: true }]];
p('# tiers（P6 の論証の検査役の台本 tiers.js の出力）');
p('| 段の比 | 線 | 読み | 形 | T と A の両方 | 組 |');
p('|---|---|---|---|---|---|');
for (const [nn, need] of NEEDS) for (const [on, opt] of OPTS) for (const [rn, rd, md] of [['上位×書き手のまま', ['top'], ['w']], ['6升（facts72）', ['top', 'pos'], ['w', 'm2', 'p']]]) for (const f of FORMS) {
  const ss = sets.filter(s => form(s) === f);
  const both = ss.filter(s => okSet(s, 'T', rd, md, need, opt) && okSet(s, 'A', rd, md, need, opt));
  p(`| ${nn} | ${on} | ${rn} | ${f} | ${both.length} | ${both.join('・') || 'なし'} |`);
}
console.log(out.join('\n'));
