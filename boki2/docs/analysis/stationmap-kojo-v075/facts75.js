// facts75.js — 版0.7.5 の第2便（道の表と小問（1）（4））の数を、全部ここで出し直す（直し役の台本）。
// 当てはめは版0.7.2 の lib72.js だけ。設定は決定 版3（⑬ 3通り・較正・上位と黒字の6つ・4つの段の比・⑪5 のまま）と決定㊶。
// 使い方：node facts75.js > facts75.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const out = []; const p = s => out.push(s);
const MODES = ['w', 'm2', 'p'];
const TN = { '214': '約2倍', '45': '4.5', '65': '6.5', '79': '7.9' };
const XN = { T: '工夫なし', A: '工夫あり' };
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const base = s => s.replace(/^F_/, '').replace(/^T_/, '');
const n6 = (s, X, opt) => L.pc2(s, [X], ['top', 'pos'], MODES, opt);
const cols = s => L.TIERS.flatMap(t => L.SEEDS.map(sd => L.row(s, t, sd)));
const H5 = ['V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'];
const ROADS = [['B', 'mJ1'], ['B2', 'mJx_P'], ['B（常連は工場の値のまま）', 'mJx_R'], ['C1 昼の外食', 'm1r'], ['C2 弁当・出前', 'm2r'], ['C1＋C2', 'm1m2r'], ['D', 'P4b'], ['E', 'P3a'], ['E', 'P3b'],
  ...H5.map(b => ['H', b]), ['C＋H', 'V_B_m1m8_mid'], ['C＋H', 'V_B_m2m8_mid']];
const MAPS = [['直した地図', s => 'T_' + s], ['いまの地図', s => s]];
// ぎりぎりの決まり（全部の道・全部の升に同じ）：上位か黒字の4本の線を満たす試しが、4つの置き方のどれかで5回のうちちょうど3回（合否の線は3回以上）
const edge = (s, X) => {
  const r = [];
  for (const rdg of ['top', 'pos']) for (const t of L.TIERS) { const n = L.SEEDS.filter(sd => L.fourOk(L.row(s, t, sd), X, rdg)).length; if (n === 3) r.push(`${rdg === 'top' ? '上位' : '黒字'} ${TN[t]}`); }
  return r;
};
p('# facts75（版0.7.5 の第2便の数。`node facts75.js`）');
const r0 = L.row('T_mJ1', '214', 6);
p(`- 0 湾岸でない工場の町の数（勝ちすぎの線の元）：${r0.mN}・その半分 ${Math.floor(r0.mN / 2)}`);
p('- 0 ぎりぎりの決まり：上位か黒字の4本の線を満たす試しが、4つの置き方（約2倍・4.5・6.5・7.9）のどれかで、5回のうちちょうど3回（合否の線は3回以上）。全部の道の全部の升に同じ決まりで当てる。0/6 の升は「落ちる」なので書かない');
p('');
p('## 1章 道ごとの数（6つのうち。工夫なし・工夫あり。別の見方＝別の担当の見方 J7）');
for (const [rd, b] of ROADS) for (const [mp, f] of MAPS) {
  const s = f(b); if (!L.has(s) || !L.full(s)) { p(`- ${rd}（${b}）・${mp}：回していない`); continue; }
  const e = ['T', 'A'].map(X => n6(s, X) > 0 ? `${XN[X]} ${edge(s, X).join('・') || 'なし'}` : `${XN[X]} 落ちる`).join('｜');
  const c = cols(s); const h = Math.floor(c[0].mN / 2);
  const fail = X => L.TIERS.filter(t => !L.tierOk2(s, t, X, 'top', 'w')).map(t => TN[t]).join('・') || 'なし';
  p(`- ${rd}（${b}）・${mp}：工夫なし ${n6(s, 'T')}・工夫あり ${n6(s, 'A')}｜別の見方 工夫なし ${n6(s, 'T', { alt2: true })}・工夫あり ${n6(s, 'A', { alt2: true })}｜ぎりぎり ${e}｜9か所を越える試し（20回のうち）工夫なし ${c.filter(r => r.rd.T.mTop > h).length}・工夫あり ${c.filter(r => r.rd.A.mTop > h).length}｜上位（書き手のまま）を落とす段階 工夫なし ${fail('T')}・工夫あり ${fail('A')}`);
}
p('');
p('## 2章 いつも勝つ町（直した地図。工夫なしの20回の試しの全部で上から3割）');
for (const [rd, b] of ROADS.filter(([, b]) => L.has('T_' + b))) { const n = L.names('T_' + b); p(`- ${rd}（${b}）：${n.always.length}（${n.always.join('・') || 'なし'}）`); }
p('');
p('## 3章 道 I（束）と道 F（黒字だけ）');
for (const [mp, f] of MAPS) for (const b of ['KO2', 'L4b']) {
  const s = f(b); const c = cols(s);
  p(`- 道 I ${b === 'KO2' ? '束だけ' : 'ラーメン店の少なさと組む'}（${s}）・${mp}：束の並べ方 ${n6(s, 'B')}・別の見方 ${n6(s, 'B', { alt2: true })}｜ぎりぎり ${n6(s, 'B') > 0 ? edge(s, 'B').join('・') || 'なし' : '落ちる'}｜名前を覚えれば当たる試し（20回のうち）${c.filter(r => !L.four(r, 'B', 'top').h2).length}`);
}
const withI = sets.filter(s => n6(s, 'B') > 0);
p(`- この売り方の並べ方で6つのうち1つ以上を満たす組（全部の組）：${withI.length}（${withI.join('・')}）`);
const pos3 = (s, X) => MODES.filter(m => L.cell2(s, X, 'pos', m) === '○').length;
for (const [mp, f] of MAPS) p(`- 道 F いまのゲーム（${f('KO2')}）・${mp}：黒字 工夫なし ${pos3(f('KO2'), 'T')}/3・工夫あり ${pos3(f('KO2'), 'A')}/3`);
const fUp = ROADS.filter(([, b]) => L.has('T_' + b)).filter(([, b]) => { const s = 'T_' + b; return n6(s, 'T') < 6 && pos3(s, 'T') === 3; });
p(`- 道 F と組むと工夫なしで黒字の3つを全部満たし、6つでは満たさない道（直した地図）：${fUp.length}（${fUp.map(([r, b]) => `${r} ${b}`).join('・')}）`);
p('');
p('## 4章 工夫なし・工夫ありの両方で6つ全部を満たす組（全部の組。較正）');
const both = (f, opt) => sets.filter(s => form(s) === f).filter(s => n6(s, 'T', opt) === 6 && n6(s, 'A', opt) === 6);
for (const [mp, f] of [['直した地図', '直較正'], ['いまの地図', '元較正']]) { const r = both(f); p(`- ${mp}：${r.length}（${r.join('・') || 'なし'}）`); }
for (const [mp, f] of [['直した地図', '直較正'], ['いまの地図', '元較正']]) { const r = both(f, { alt2: true }); p(`- 別の見方・${mp}：${r.length}（${r.join('・') || 'なし'}）`); }
// 約2倍を数えない（3つの置き方）：上位と黒字の6つで
const ok3 = (s, X, rdg, m, opt) => ['45', '65', '79'].every(t => L.tierOk2(s, t, X, rdg, m, opt));
const n6x = (s, X) => ['top', 'pos'].reduce((a, rdg) => a + MODES.filter(m => ok3(s, X, rdg, m)).length, 0);
for (const [mp, f] of [['直した地図', '直較正'], ['いまの地図', '元較正']]) { const r = sets.filter(s => form(s) === f).filter(s => n6x(s, 'T') === 6 && n6x(s, 'A') === 6); p(`- 約2倍（いまのゲーム）を数えない・${mp}：${r.length}（${r.join('・') || 'なし'}）`); }
p('');
p('## 5章 小問（1）：線を外すと（両方で6つ全部を満たす組。較正）');
for (const [nm, opt] of [['そのまま', undefined], ['勝ちすぎの線を外す', { h1max: 99 }], ['名前の線を外す', { h2off: true }], ['両方を外す', { h1max: 99, h2off: true }]]) for (const [mp, f] of [['直した地図', '直較正'], ['いまの地図', '元較正']]) {
  const r = both(f, opt); p(`- ${nm}・${mp}：${r.length}（${r.join('・') || 'なし'}）`);
}
p('');
p('## 6章 32通り（約2倍を数えるか2×見方4（書き手のまま・余白2・⑬\'・別の見方）×形4（地図2×強さを合わせ直すか2））で、工夫なし・工夫ありの両方で上位の3つの線を満たす数。上位だけの数で、合否の6つとは物差しが違う');
const passT = (c, need) => c === '○' || (c.startsWith('△') && need.every(t => c.slice(1).split(',').includes(t)));
const cnt = {};
for (const need of [['2', '4.5', '6.5', '7.9'], ['4.5', '6.5', '7.9']]) for (const [md, opt] of [['w'], ['m2'], ['p'], ['m2', { alt2: true }]]) for (const f of ['元較正', '元固定', '直較正', '直固定'])
  for (const s of sets.filter(x => form(x) === f)) if (['T', 'A'].every(X => passT(L.cell2(s, X, 'top', md, opt), need))) cnt[base(s)] = (cnt[base(s)] || 0) + 1;
for (const b of ['mJx_P', ...H5]) p(`- ${b}：${cnt[b] || 0}`);
p('');
p('## 7章 H の寄せ方の組（名に m8 を含む組と V_C4_cD_k075）。直した地図・較正の工夫ありの数の分かれ');
const m8b = [...new Set(sets.map(base))].filter(b => /m8/.test(b) || b === 'V_C4_cD_k075').sort();
const hist = {}; let notRun = 0;
for (const b of m8b) { if (!sets.includes('T_' + b)) { notRun++; continue; } const v = n6('T_' + b, 'A'); hist[v] = (hist[v] || 0) + 1; }
p(`- 組の数 ${m8b.length}・直した地図で回していない ${notRun}・直した地図で回した ${m8b.length - notRun}・工夫ありの分かれ ${Object.entries(hist).map(([k, v]) => `${k}つ→${v}`).join('・')}`);
for (const [mp, f] of MAPS) p(`- 表の H の5つ・${mp}：${H5.map(b => `${b} 工夫なし ${n6(f(b), 'T')}・工夫あり ${n6(f(b), 'A')}`).join('｜')}`);
console.log(out.join('\n'));
