// robust.js — 「T と A の両方」（上位）で残る組を、形4つ×⑬ の読み4つ（書き手のまま w・余白2 m2・⑬' p・判定役 J7 の読み alt2）
// ×段の比（4つ／2.14 を外した3つ）の32の設定で数え、組（base 名）ごとに何設定で残るかを出す。
// 決定㉝ の「B2 だけ」が、設定の選び方にどれだけ依るかを見るため。
// 使い方：node robust.js > robust.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const base = s => s.replace(/^F_/, '').replace(/^T_/, '');
const passT = (c, need) => c === '○' || (c.startsWith('△') && need.every(t => c.slice(1).split(',').includes(t)));
const READS = [['w', 'w', undefined], ['m2', 'm2', undefined], ["p", 'p', undefined], ['alt2', 'm2', { alt2: true }]];
const NEEDS = [['4段', ['2', '4.5', '6.5', '7.9']], ['3段', ['4.5', '6.5', '7.9']]];
const cnt = {}; const where = {};
const out = ['# robust（P6 の論証の検査役の台本 robust.js の出力）', '', '| 段 | 読み | 元較正 | 元固定 | 直較正 | 直固定 |', '|---|---|---|---|---|---|'];
for (const [nn, need] of NEEDS) for (const [rn, md, opt] of READS) {
  const cellsRow = [];
  for (const f of ['元較正', '元固定', '直較正', '直固定']) {
    const both = sets.filter(s => form(s) === f).filter(s => ['T', 'A'].every(X => passT(L.cell2(s, X, 'top', md, opt), need)));
    for (const s of both) { const b = base(s); cnt[b] = (cnt[b] || 0) + 1; (where[b] = where[b] || []).push(`${nn}/${rn}/${f}`); }
    cellsRow.push(both.map(base).join('・') || 'なし');
  }
  out.push(`| ${nn} | ${rn} | ${cellsRow.join(' | ')} |`);
}
out.push('', '## 組ごとに残る設定の数（32のうち）');
for (const [b, n] of Object.entries(cnt).sort((a, b) => b[1] - a[1])) out.push(`- ${b}：${n}（4段で ${where[b].filter(x => x.startsWith('4段')).length}・直した地図で ${where[b].filter(x => /直/.test(x)).length}）`);
console.log(out.join('\n'));
