// facts74.js — 版0.7.4 の問いの文の数（線ぎわ・別の読み・いつも勝つ町・32通り）を出す（直し役の台本）。
// 当てはめは版0.7.2 の lib72.js だけ。設定は決定㉘〜㊵ 版3（⑬ 3通り・較正・上位と黒字・4つの段の比・⑪5 のまま）。
// 使い方：node facts74.js > facts74.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const out = []; const p = s => out.push(s);
const TN = { '214': '約2倍（いまのゲーム）', '45': '4.5', '65': '6.5', '79': '7.9' };
const ROADS = [['B', 'mJ1'], ['B2', 'mJx_P'], ['B（常連だけ工場）', 'mJx_R'], ['C 昼の外食', 'm1r'], ['C 弁当・出前', 'm2r'], ['D', 'P4b'], ['E', 'P3a'], ['E', 'P3b'],
  ['H', 'V_A_m8_mid'], ['H', 'V_C2_m8c_k075'], ['H', 'V_C3_m4r07_m8k05'], ['H', 'V_C4_cD_k075'], ['H', 'V_C4_floor_m8k075']];
const XN = { T: '工夫なし', A: '工夫あり' };
p('# facts74（版0.7.4 の問いの文の数。`node facts74.js`）');
p('- 線ぎわの読み方：段の比ごとに、上位の4本の線（湾岸3か所以上・工場の町2か所以上・工場の町9か所以下・暗記）を満たす試しの数（5回のうち。合否の線は3回以上）と、20回の試しの「上から3割に入る工場の町」の最小と最大（線は2以上・9以下）。合否（上位・書き手のまま）の段の比も書く');
p('');
p('## 1章 線ぎわ（駅を直した地図・較正）');
for (const [rd, b] of ROADS) {
  const s = 'T_' + b;
  for (const X of ['T', 'A']) {
    const per = L.TIERS.map(t => `${TN[t]} ${L.SEEDS.filter(sd => L.fourOk(L.row(s, t, sd), X, 'top')).length}`);
    const okT = L.TIERS.filter(t => L.tierOk2(s, t, X, 'top', 'w')).map(t => TN[t]);
    const mt = L.TIERS.flatMap(t => L.SEEDS.map(sd => L.row(s, t, sd).rd[X].mTop));
    const at = v => L.TIERS.flatMap(t => L.SEEDS.filter(sd => L.row(s, t, sd).rd[X].mTop === v).map(() => TN[t]));
    const mn = Math.min(...mt), mx = Math.max(...mt);
    p(`- ${rd}（${b}）・${XN[X]}：満たす試し（5回のうち）${per.join('・')}｜上位の合否で通る段の比 ${okT.join('・') || 'なし'}｜上から3割の工場の町 最小 ${mn}（${at(mn).length}回・${[...new Set(at(mn))].join('・')}）・最大 ${mx}（${at(mx).length}回・${[...new Set(at(mx))].join('・')}）`);
  }
}
p('');
p('## 2章 いつも勝つ町・工夫で勝ち負けが変わる町（駅を直した地図）');
for (const [rd, b] of ROADS) { const n = L.names('T_' + b); p(`- ${rd}（${b}）：いつも勝つ町 ${n.always.length}（${n.always.join('・')}）・工夫で勝ち負けが変わる町 ${n.rescue.length}（${n.rescue.join('・')}）`); }
p('');
p('## 3章 32通り（段の比2通り×⑬ の読み4つ×形4つ）で、工夫なし・工夫ありの両方の上位を満たす数（全部の組）');
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const base = s => s.replace(/^F_/, '').replace(/^T_/, '');
const passT = (c, need) => c === '○' || (c.startsWith('△') && need.every(t => c.slice(1).split(',').includes(t)));
const cnt = {};
for (const need of [['2', '4.5', '6.5', '7.9'], ['4.5', '6.5', '7.9']]) for (const [md, opt] of [['w'], ['m2'], ['p'], ['m2', { alt2: true }]]) for (const f of ['元較正', '元固定', '直較正', '直固定'])
  for (const s of sets.filter(x => form(x) === f)) if (['T', 'A'].every(X => passT(L.cell2(s, X, 'top', md, opt), need))) cnt[base(s)] = (cnt[base(s)] || 0) + 1;
for (const b of ['mJx_P', 'V_C3_m4r07_m8k05', 'V_A_m8_mid', 'V_C4_cD_k075', 'V_C4_floor_m8k075', 'V_C2_m8c_k075', 'mJ1', 'mJx_R', 'm1r', 'm2r', 'P4b', 'P3a', 'P3b']) p(`- ${b}：${cnt[b] || 0}`);
p('');
p('## 4章 道 I（束の並べ方）の別の読みと線ぎわ');
for (const s of ['T_KO2', 'KO2', 'T_L4b', 'L4b']) {
  const per = L.TIERS.map(t => `${TN[t]} ${L.SEEDS.filter(sd => L.fourOk(L.row(s, t, sd), 'B', 'top')).length}`);
  const h2 = L.TIERS.flatMap(t => L.SEEDS.filter(sd => !L.four(L.row(s, t, sd), 'B', 'top').h2)).length;
  p(`- ${s}：束の並べ方 ${L.pc2(s, ['B'])}/6・別の読み ${L.pc2(s, ['B'], ['top', 'pos'], L.MODES, { alt2: true })}/6｜満たす試し（5回のうち）${per.join('・')}｜暗記の線を越える試し 20回のうち ${h2}回`);
}
console.log(out.join('\n'));
