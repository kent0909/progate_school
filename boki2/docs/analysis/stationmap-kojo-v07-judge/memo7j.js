// 版0.7 の判定役の台本 5：暗記 (i)（PLAN 12.9・13.1）を自分で数える。⑪5 を外した数えの升ごとの違いも出す。
// 使い方：node memo7j.js > memo7j.md
const J = require('./judge7.js');
const { R, SP, SPL, SO, med, KO2of, verdict, MODES } = J;
const P = (s) => console.log(s);
const DIG = (ch) => parseInt(ch, 36);
function memoM(g, s) {
  const r6 = R[g][`${s}_6`]; const order = r6.mSites.map((x) => x[0]);
  const pick = [...order].sort((a, b) => (r6.perM[b] - r6.perM[a]) || (order.indexOf(a) - order.indexOf(b))).slice(0, 2);
  const hs = ['18', '30', '42', '54'].map((so) => { const p = R[g][`${s}_${so}`].perM; return (p[pick[0]] + p[pick[1]]) / 24; });
  return { hit: (100 * hs.reduce((a, b) => a + b, 0)) / 4, pick };
}
function memoAttr(g, s, L) {
  const r6 = R[g][`${s}_6`]; const idx = []; for (let i = 0; i < r6.grp.length; i++) if (r6.grp[i] === L) idx.push(i);
  const pick = [...idx].sort((a, b) => (DIG(r6.top30[b]) - DIG(r6.top30[a])) || (a - b)).slice(0, 2);
  const hs = ['18', '30', '42', '54'].map((so) => { const t = R[g][`${s}_${so}`].top30; return (DIG(t[pick[0]]) + DIG(t[pick[1]])) / 24; });
  return (100 * hs.reduce((a, b) => a + b, 0)) / 4;
}
const LN = { w: '湾岸', o: '事務所', s: '商業', t: '商店街', j: '住宅地', h: '繁華街' };
P('<!-- 判定役の台本 memo7j.js の出力 -->');
P('# memo7j：暗記 (i) と基準');
P('## 基準（KO2・T_KO2 の M 以外6属性。2.14・4.5・6.5・7.9）');
for (const k of ['KO2', 'T_KO2', 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030']) for (const L of Object.keys(LN)) P(`- ${k} ${LN[L]}：${SP.map((s) => Math.round(memoAttr(k, s, L))).join('・')}`);
P('## M の当たり（2.14・4.5・6.5・7.9）と hitM（seed 6 の4つ）');
for (const g of ['KO2', 'mJ1', 'T_mJ1', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', 'm2r', 'P4b', 'V_C3_m4r05_m7e05', 'T_V_C3_m4r05_m7e05', 'V_C3_m4r05_m7e1', 'V_C1_m8_k075', 'V_C1_m8_k08125', 'V_C1_m8_k06875', 'V_C2_m8c_k0875', 'V_X_m8_k0875']) {
  if (!R[g]) { P(`- ${g}：出力なし`); continue; }
  P(`- ${g}：${SP.map((s) => Math.round(memoM(g, s).hit)).join('・')}　hitM ${SP.map((s) => R[g][`${s}_6`].hitM).join('・')}　覚えた ${SP.map((s) => memoM(g, s).pick.join('+')).join('｜')}`);
}
P('## ⑪5 を外した数えで升が変わる所（元較正の組）');
for (const g of Object.keys(R).filter((x) => x !== 'K0' && x !== 'T_K0')) {
  const ch = [];
  for (const o of ['T', 'A', 'B']) for (const rd of ['top', 'pos']) for (const m of MODES) { const a = verdict(g, o, rd, m), b = verdict(g, o, rd, m, { no5: true }); if (a.sym !== b.sym) ch.push(`${o}${rd === 'top' ? '上位' : '黒字'}/${m} ${a.sym}→${b.sym}`); }
  if (ch.length) P(`- ${g}：${ch.join('、')}`);
}
