// no5.js — 決定㊲（⑪5 は余白0のまま）と ㉝ の組み合わせ：⑪5 を外した数え（6-9 の (iii)、合否に使わない数え）で、
// 「T と A の両方 6/6」の組がどう変わるか（参考。㊲ の逆の設定を見るため）。
// 使い方：node no5.js > no5.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const out = ['# no5（P6 の論証の検査役の台本 no5.js の出力）'];
for (const f of ['元較正', '元固定', '直較正', '直固定']) {
  const ss = sets.filter(s => form(s) === f);
  const both = ss.filter(s => L.pc2(s, ['T'], ['top', 'pos'], L.MODES, { no5: true }) === 6 && L.pc2(s, ['A'], ['top', 'pos'], L.MODES, { no5: true }) === 6);
  out.push(`- ⑪5 を外す・${f}：T と A の両方 6/6 ＝ ${both.length}（${both.join('・') || 'なし'}）`);
}
console.log(out.join('\n'));
