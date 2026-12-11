// facts73.js — 版0.7.3 の問いの下書き（0v73.1）の数を、司令塔の決定㉘〜㊵ 版2 の設定で出す（直し役の台本）。
// 設定：⑬ は3通り（書き手のまま w・余白2 m2・⑬' p）を並べる／較正の形／直した地図（主）といまの地図（事実として並べる）／
//       段の比4つ（2.14 を入れる）／⑪5 のまま。並べ方は T（工夫を数えない）と A（工夫を数える）の両方。I＝束（列 B）。
// 数の当てはめは lib72.js（版0.7.2 の直し役の台本。検査役2人の出力と292行で違い0）だけを使い、P6-check の台本は呼ばない。
// 使い方：node facts73.js > facts73.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const out = []; const p = s => out.push(s);
const MODES = ['w', 'm2', 'p'];
const MN = { w: '書き手のまま', m2: '余白2', p: "⑬'" };
const sym = c => (c === '○' ? '○' : c === '×' ? '×' : c);
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const base = s => s.replace(/^F_/, '').replace(/^T_/, '');
const n6 = (s, X, opt) => L.pc2(s, [X], ['top', 'pos'], MODES, opt);
const cells = (s, X, rdg, opt) => MODES.map(m => sym(L.cell2(s, X, rdg, m, opt))).join('');

p('# facts73（版0.7.3 の問いの下書きの数。`node facts73.js`）');
p('- 設定（決定㉘〜㊵ 版2）：⑬ は3通り（書き手のまま・余白2・⑬\'）を並べる。較正の形。主は直した地図、いまの地図は事実として並べる。段の比4つ（2.14 を入れる）。⑪5 のまま');
p('- 升の書き方：「上位 ○○○」＝上位（上から3割に2か所以上）を書き手のまま・余白2・⑬\' の順に。「黒字」＝赤字にならない所が2か所以上。/6＝上位と黒字×3通りの ○ の数。J7＝判定役の J7 の読み（余白2 を K0 の○を問わずに読む）で数え直した /6');
p('');
p('## 1章 道ごとの T と A（直した地図・較正）と、いまの地図・較正');
p('| 道 | 組 | 地図 | T 上位 | T 黒字 | T /6 | A 上位 | A 黒字 | A /6 | I 上位 | I 黒字 | I /6 | J7 の読みで T/A |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const ROADS = [['なし', 'KO2'], ['B', 'mJ1'], ['B2', 'mJx_P'], ['B（常連だけ工場）', 'mJx_R'], ['C', 'm1r'], ['C', 'm2r'], ['C＋C', 'm1m2r'], ['D', 'P4b'], ['D（λ だけ）', 'L4b'], ['E', 'P3a'], ['E', 'P3b'],
  ['H', 'V_A_m8_mid'], ['H', 'V_C2_m8c_k075'], ['H', 'V_C3_m4r07_m8k05'], ['H', 'V_C4_cD_k075'], ['H', 'V_C4_floor_m8k075'], ['C＋H', 'V_B_m1m8_mid'], ['C＋H', 'V_B_m2m8_mid']];
for (const [rd, b] of ROADS) for (const [mp, s] of [['直した地図', 'T_' + b], ['いまの地図', b]]) {
  if (!L.has(s) || !L.full(s)) { p(`| ${rd} | ${b} | ${mp} | 回していない |||||||||| |`); continue; }
  p(`| ${rd} | ${b} | ${mp} | ${cells(s, 'T', 'top')} | ${cells(s, 'T', 'pos')} | T ${n6(s, 'T')}/6 | ${cells(s, 'A', 'top')} | ${cells(s, 'A', 'pos')} | A ${n6(s, 'A')}/6 | ${cells(s, 'B', 'top')} | ${cells(s, 'B', 'pos')} | I ${n6(s, 'B')}/6 | J7 T ${n6(s, 'T', { alt2: true })}/6・A ${n6(s, 'A', { alt2: true })}/6 |`);
}
p('');
p('## 1b章 道ごとの数（上の表を数にした行。下書きはこの行に当てる）');
const cnt3 = (s, X, rdg) => MODES.filter(m => L.cell2(s, X, rdg, m) === '○').length;
for (const [rd, b] of ROADS) for (const [mp, s] of [['直した地図', 'T_' + b], ['いまの地図', b]]) {
  if (!L.has(s) || !L.full(s)) continue;
  p(`- ${mp}・${rd}（${b}）：T ${n6(s, 'T')}/6（上位 ${cnt3(s, 'T', 'top')}/3・黒字 ${cnt3(s, 'T', 'pos')}/3）｜A ${n6(s, 'A')}/6（上位 ${cnt3(s, 'A', 'top')}/3・黒字 ${cnt3(s, 'A', 'pos')}/3）｜I ${n6(s, 'B')}/6｜J7 の読み T ${n6(s, 'T', { alt2: true })}/6・A ${n6(s, 'A', { alt2: true })}/6`);
}
p('');
p('## 2章 T と A の両方で 6/6 の組（全部の組。K0 を除く）');
const both = (f, opt) => sets.filter(s => form(s) === f).filter(s => n6(s, 'T', opt) === 6 && n6(s, 'A', opt) === 6);
for (const f of ['直較正', '元較正']) {
  const b0 = both(f);
  p(`- 両方 6/6・${f === '直較正' ? '直した地図' : 'いまの地図'}・較正：${b0.length}（${b0.join('・') || 'なし'}）`);
}
p(`- 両方 6/6・直した地図・較正・J7 の読み：${both('直較正', { alt2: true }).length}`);
p(`- 片側だけ 6/6・直した地図・較正：T だけ ${sets.filter(s => form(s) === '直較正' && n6(s, 'T') === 6 && n6(s, 'A') !== 6).length}・A だけ ${sets.filter(s => form(s) === '直較正' && n6(s, 'A') === 6 && n6(s, 'T') !== 6).length}`);
p('');
p('## 3章 B2（T_mJx_P）が残る理由の切り分け（上位の3通り。段の比の要る数を変える）');
const passT = (c, need) => c === '○' || (c.startsWith('△') && need.every(t => c.slice(1).split(',').includes(t)));
const N4 = ['2', '4.5', '6.5', '7.9'], N3 = ['4.5', '6.5', '7.9'];
const bothTop = (f, need, mode, opt) => sets.filter(s => form(s) === f).filter(s => ['T', 'A'].every(X => passT(L.cell2(s, X, 'top', mode, opt), need)));
for (const [nn, need] of [['4段（2.14 を入れる）', N4], ['3段（2.14 を外す）', N3]]) for (const f of ['直較正', '元較正']) {
  const r = bothTop(f, need, 'w');
  p(`- 上位・書き手のまま・${nn}・${f === '直較正' ? '直した地図' : 'いまの地図'}・較正：T と A の両方 ○ ＝ ${r.length}（${r.map(base).join('・') || 'なし'}）`);
}
// 32の設定（段2×読み4×形4）で残る数
const READS = [['w', 'w', undefined], ['m2', 'm2', undefined], ['p', 'p', undefined], ['J7', 'm2', { alt2: true }]];
const cnt = {};
for (const need of [N4, N3]) for (const [, md, opt] of READS) for (const f of ['元較正', '元固定', '直較正', '直固定']) for (const s of bothTop(f, need, md, opt)) cnt[base(s)] = (cnt[base(s)] || 0) + 1;
const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5);
p(`- 32の設定（段の比2通り×⑬ の読み4つ×形4つ）で残る数：${top.map(([b, n]) => `${b} ${n}`).join('・')}`);
// 線ぎわ
const T6 = L.row('T_mJx_P', '214', 6);
const mt = X => L.TIERS.flatMap(t => L.SEEDS.map(sd => L.row('T_mJx_P', t, sd).rd[X].mTop));
p(`- T_mJx_P・2.14・seed 6：T の M の上位30% ＝ ${T6.rd.T.mTop}（⑪m の線は2以上）・A の M の上位30% ＝ ${T6.rd.A.mTop}`);
p(`- T_mJx_P の A の M の上位30%：20列の最小 ${Math.min(...mt('A'))}・最大 ${Math.max(...mt('A'))}（勝ちすぎの線 H1m は M の数 ${T6.mN} の半分 ${Math.floor(T6.mN / 2)} 以下）・最大の列 ${L.TIERS.flatMap(t => L.SEEDS.filter(sd => L.row('T_mJx_P', t, sd).rd.A.mTop === Math.max(...mt('A'))).map(sd => L.TNAME[t] + '/' + sd)).join('・')}`);
p(`- T_mJx_P の T の M の上位30%：20列の最小 ${Math.min(...mt('T'))}・最大 ${Math.max(...mt('T'))}・2 の列 ${L.TIERS.flatMap(t => L.SEEDS.filter(sd => L.row('T_mJx_P', t, sd).rd.T.mTop === 2).map(sd => L.TNAME[t] + '/' + sd)).join('・')}`);
p('');
p('## 4章 勝ちすぎの線（H1m）と暗記の線（H2m）を外すと（両方 6/6 の組。較正）');
for (const [nm, opt] of [['そのまま', undefined], ['勝ちすぎの線を外す', { h1max: 99 }], ['暗記の線を外す', { h2off: true }], ['両方を外す', { h1max: 99, h2off: true }]]) for (const f of ['直較正', '元較正']) {
  const r = both(f, opt);
  p(`- ${nm}・${f === '直較正' ? '直した地図' : 'いまの地図'}：${r.length}（${r.join('・') || 'なし'}）`);
}
p('');
p('## 5章 ⑪5 を外すと（両方 6/6。較正。合否には使わない：決定㊲）');
for (const f of ['直較正', '元較正']) { const r = both(f, { no5: true }); p(`- ⑪5 を外す・${f === '直較正' ? '直した地図' : 'いまの地図'}：${r.length}（${r.join('・') || 'なし'}）`); }
console.log(out.join('\n'));
