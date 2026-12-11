// q3.js — 抜いた引用の中身の確かめ（⑪5 を外した数え・T_P3a の 7.9・線を外した A の6升）。node q3.js > q3.md
'use strict';
const J = require('./jl.js');
const { g, SO } = J;
const P = s => console.log(s);
P('# q3（判定役。`node q3.js > q3.md`）');
const ch = J.sets().filter(s => J.n12(s, ['T', 'A', 'B']) !== J.n12(s, ['T', 'A', 'B'], ['top', 'pos'], { no5: true }) && J.D[`${s}|79|6`].dir === 'out7');
P(`- ⑪5 を外して 18 の数が変わる組（out7）：${ch.length}：${ch.map(s => `${s} ${J.n12(s, ['T', 'A', 'B'])}→${J.n12(s, ['T', 'A', 'B'], ['top', 'pos'], { no5: true })}`).join('・')}`);
const dn = J.sets().filter(s => J.n12(s, ['T', 'A', 'B']) > J.n12(s, ['T', 'A', 'B'], ['top', 'pos'], { no5: true }));
P(`- ⑪5 を外して減る組：${dn.length}`);
P('- T_P3a の A 上位 7.9（書き手のまま）seed ごと：' + SO.map(o => `${o}:4本${J.four(g('T_P3a', '79', o), 'A', 'top') ? '○' : '×'}/壊れ${J.broken('T_P3a', '79', o, 'A', 'w').join('+') || '0'}`).join(' ') + `・段の比を満たす ${J.tier('T_P3a', '79', 'A', 'top', 'w')}`);
P('- A の6升（直較正）：線なし（そのまま）／H1m を外す／H2m を外す／両方を外す');
for (const s of ['T_mJ1', 'T_P4b', 'T_P4a', 'T_m2r', 'T_P3a', 'T_mJx_P'])
  P(`  - ${s}：${[{}, { h1: 99 }, { noH2: true }, { h1: 99, noH2: true }].map(o => J.n12(s, ['A'], ['top', 'pos'], o)).join('／')}・A で H2m が × の列 ${J.col(s, r => (r.R.A.F != null && r.R.A.W != null && r.R.A.F < 0.85 && r.R.A.W < 0.85) ? 0 : 1).reduce((a, b) => a + b)}/20`);
P('- H1m を ≦10・≦11 にした T_mJ1・T_P4b の A 上位の升（書き手のまま/余白2/⑬\'）');
for (const s of ['T_mJ1', 'T_P4b']) P(`  - ${s}：≦10 ${J.MODES.map(m => J.mark(s, 'A', 'top', m, { h1: 10 })).join('/')}｜≦11 ${J.MODES.map(m => J.mark(s, 'A', 'top', m, { h1: 11 })).join('/')}`);
// 余白2 の読みを変えた感度（K0 の○を条件にしない読み）
P('- 感度：「余白2」を「K0 の最小−組の最小≧2 なら壊れ（K0 の○を問わない）」と読んだときの主な数（直較正の部分形・勧めの表）');
const A2 = { alt2: true };
for (const s of ['T_mJx_P', 'T_mJx_R', 'T_mJx_C', 'T_mJx_X', 'T_mJ1', 'T_P4b', 'T_V_A_m8_mid', 'P6_P4b_s010', 'P6_m2r_s010', 'P6_A_m8_mid_s010', 'P6_A_m8_mid_s020'])
  P(`  - ${s}：12 ${J.n12(s)}→${J.n12(s, ['T', 'A'], ['top', 'pos'], A2)}・A/6 ${J.n12(s, ['A'])}→${J.n12(s, ['A'], ['top', 'pos'], A2)}`);
P(`  - 12/12 の組（全部）：そのまま ${J.sets().filter(s => J.n12(s) === 12).join('・')}｜読みかえ ${J.sets().filter(s => J.n12(s, ['T', 'A'], ['top', 'pos'], A2) === 12).join('・')}`);
