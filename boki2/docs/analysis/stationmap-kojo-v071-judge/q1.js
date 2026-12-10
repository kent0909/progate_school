// q1.js — 問い1：0v71.1・0v71.2・0v71.3・0v71.18 の数を自分の当てはめで数え直す。node q1.js > q1.md
'use strict';
const J = require('./jl.js');
const { g, n12, mark, col, rng, med, sets, exists, KO2, OTHER5 } = J;
const out = [];
const P = s => out.push(s);
const all = sets();
const out7 = all.filter(s => J.D[`${s}|79|6`].dir === 'out7');
const out71 = all.filter(s => J.D[`${s}|79|6`].dir === 'out71');
P('# q1（判定役の数え直し。`node pj.js && node q1.js > q1.md`）');
P(`- 組：out7 ${out7.length}・out71 ${out71.length}`);
// ---- 1. 12/12 の組
P('\n## 1章 12（T・A）の数と 12/12 の組');
const N = {}; for (const s of all) N[s] = { n12: n12(s), n18: n12(s, ['T', 'A', 'B']), nT: n12(s, ['T']), nA: n12(s, ['A']), nB: n12(s, ['B']) };
P(`- out7 で 12/12：${out7.filter(s => N[s].n12 === 12).join('・')}（${out7.filter(s => N[s].n12 === 12).length}）`);
P(`- out71 で 12/12：${out71.filter(s => N[s].n12 === 12).join('・')}（${out71.filter(s => N[s].n12 === 12).length}）`);
P(`- 18/18 の組：${all.filter(s => N[s].n18 === 18).length}`);
const cand = out7.filter(s => s !== 'K0' && s !== 'T_K0');
P(`- out7 の基準 K0・T_K0 を除いた組 ${cand.length}。T で1つ以上 ○ かつ B で1つ以上 ○：${cand.filter(s => N[s].nT > 0 && N[s].nB > 0).length}`);
P(`- 18 と 12 が違う組（B に ○ がある組）：${all.filter(s => N[s].n18 !== N[s].n12).join('・')}`);
// 4つの形の 12
const form4 = b => [b, 'F_' + b, 'T_' + b, 'F_T_' + b].map(s => exists(s) ? N[s].n12 : '—').join('・');
P('\n### 4つの形（元較正・元固定・直較正・直固定）の 12');
for (const b of ['KO2', 'mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm2r', 'm1r', 'm1m2r', 'mJo_F', 'mJx_F', 'mJo_P', 'mJx_P', 'mJx_R', 'mJx_C', 'mJx_X', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075', 'V_C3_m7e05_m8k05', 'V_C3_m7e0_m8k05', 'V_B_m4m7_mid'])
  P(`- ${b}：${form4(b)}`);
// 直較正の部分形
P('\n### 直較正の部分形10組（T_mJo_*・T_mJx_*）の 12・T/6・A/6');
for (const s of out71.filter(s => /^T_mJ[ox]_/.test(s))) P(`- ${s}：12＝${N[s].n12}・T ${N[s].nT}・A ${N[s].nA}`);
P(`- 直較正で 12/12 の部分形：${out71.filter(s => /^T_mJ[ox]_/.test(s) && N[s].n12 === 12).join('・')}`);
// ---- 2. KO2 の升
P('\n## 2章 KO2・T_KO2 の升（書き手のまま/余白2/⑬\'）');
for (const s of ['KO2', 'T_KO2']) {
  const r = []; for (const X of ['T', 'A', 'B']) for (const rd of ['top', 'pos']) r.push(`${X}${rd === 'top' ? '上位' : '黒字'} ${J.MODES.map(m => mark(s, X, rd, m)).join('/')}`);
  P(`- ${s}：${r.join('・')}`);
}
// M 上位30%（並べ方ごと）
const mtop = (s, X) => rng(col(s, r => r.R[X].mTop));
P('\n## 3章 M の上位30% の数（20列の中央・最小〜最大）');
for (const s of ['K0', 'KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P4b', 'T_P4b', 'T_m2r', 'mJx_X', 'T_mJx_P', 'T_mJx_X', 'T_mJx_R', 'T_mJx_C', 'V_A_m8_mid', 'T_V_A_m8_mid'])
  P(`- ${s}：T ${mtop(s, 'T')}・A ${mtop(s, 'A')}・B ${mtop(s, 'B')}・A で9越え ${col(s, r => r.R.A.mTop > 9 ? 1 : 0).reduce((a, b) => a + b)}/20`);
// ---- 4. 湾岸
P('\n## 4章 湾岸の上位30% の KO2 との差（T・A）');
let nzMed = 0; const nzCol = [];
for (const s of all.filter(s => !['KO2', 'T_KO2', 'K0', 'T_K0'].includes(s))) {
  let any = false;
  for (const X of ['T', 'A']) {
    const d = []; for (const t of J.TI) for (const o of J.SO) d.push(g(s, t, o).R[X].wTop - g(KO2(s), t, o).R[X].wTop);
    if (med(d) !== 0) nzMed++;
    if (d.some(v => v !== 0)) any = true;
  }
  if (any) nzCol.push(s);
}
P(`- 差の中央が0でない（組×並べ方。out7＋out71）：${nzMed}`);
P(`- 0でない列のある組：${nzCol.length}（out7 だけ ${nzCol.filter(s => out7.includes(s)).length}、うち P6 ${nzCol.filter(s => /^(F_)?P6_/.test(s) && out7.includes(s)).length}）：${nzCol.join('・')}`);
const wmed = s => rng(col(s, r => r.R.T.wMed));
const wdiff = s => rng(col(s, (r, t, o) => r.R.T.wMed - g(KO2(s), t, o).R.T.wMed));
P(`- 湾岸の利益の中央（T、万）：mJ1 ${wmed('mJ1')}・KO2 ${wmed('KO2')}・差 ${wdiff('mJ1')}`);
P(`- M の利益の中央（T、万）：KO2 ${rng(col('KO2', r => r.R.T.mMed))}・mJ1 ${rng(col('mJ1', r => r.R.T.mMed))}・T_mJ1 ${rng(col('T_mJ1', r => r.R.T.mMed))}`);
// ---- 5. 名
P('\n## 5章 勝つ名（M の上位30% に入った列の数）');
const names = (s, X) => { const c = {}; for (const r of col(s, r => r)) for (const n of r.R[X].names) c[n] = (c[n] || 0) + 1; return c; };
for (const s of ['mJ1', 'T_mJ1', 'V_A_m8_mid', 'T_V_A_m8_mid', 'P3a', 'T_P3a', 'T_m2r', 'T_m1r', 'P4b', 'T_P4b', 'T_P4a', 'T_mJx_P']) {
  const cT = names(s, 'T'), cA = names(s, 'A');
  const always = Object.keys(cT).filter(n => cT[n] === 20);
  const save = Object.keys(cA).filter(n => cA[n] >= 10 && (cT[n] || 0) <= 5);
  P(`- ${s}：T で1列以上 ${Object.keys(cT).length}・A で1列以上 ${Object.keys(cA).length}・T で20列 ${always.length}（${always.join('・')}）・救える（A≧10・T≦5）${save.length}（${save.join('・')}）`);
}
const cm = names('mJ1', 'T'), ct = names('T_mJ1', 'T');
P(`- mJ1 の T の名と列：${Object.entries(cm).map(([k, v]) => k + ' ' + v).join('・')}`);
P(`- T_mJ1 の T の名と列：${Object.entries(ct).map(([k, v]) => k + ' ' + v).join('・')}`);
// P3 の残り
P('\n## 6章 P3 の工場のまま（restTop>0 の列）');
for (const s of ['P3a', 'P3b', 'T_P3a', 'T_P3b', 'F_P3a', 'F_T_P3a']) {
  const c = X => col(s, r => (r.R[X].p3 && r.R[X].p3.restTop > 0) ? 1 : 0).reduce((a, b) => a + b);
  P(`- ${s}：T ${c('T')}/20・A ${c('A')}/20・B ${c('B')}/20（B の restTop 中央 ${med(col(s, r => r.R.B.p3.restTop))}）・住工混在の数 ${g(s, '79', 6).R.T.p3.n}`);
}
// ---- 7. 勧めの表
P('\n## 7章 勧めの表（0v71.2）');
P('| 組 | 直較正A/6 | 直較正T/6 | 元較正A/6 | 直固定A/6 | 元固定T+A/12 | 直較正T+A/12 | Afix 直較正 |');
P('|---|---|---|---|---|---|---|---|');
const nn = (s, Xs) => exists(s) ? n12(s, Xs) : '—';
for (const b of ['mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm2r', 'm1r', 'mJo_F', 'mJx_F', 'mJx_P', 'mJx_R', 'mJx_C', 'mJx_X', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075']) {
  const T = 'T_' + b;
  const af = exists(T) && g(T, '79', 6).afix != null ? rng(col(T, r => r.afix)) : '—';
  P(`| ${b} | ${nn(T, ['A'])} | ${nn(T, ['T'])} | ${nn(b, ['A'])} | ${nn('F_T_' + b, ['A'])} | ${nn('F_' + b, ['T', 'A'])} | ${nn(T, ['T', 'A'])} | ${af} |`);
}
const rec = all.filter(s => /^T_/.test(s) && !/^T_(K0|KO2)$/.test(s) && n12(s, ['A']) > 0);
P(`- 直較正・A で1つ以上 ○ の組（T_ の名）：${rec.map(s => s + ' ' + n12(s, ['A'])).join('・')}（${rec.length}）`);
// ---- 8. 押し出し
P('\n## 8章 押し出し（減りだけ・差し引き。T・A。20列の中央（最小〜最大））');
function push(s, X) {
  const dec = [], net = [], kd = [];
  for (const t of J.TI) for (const o of J.SO) {
    const r = g(s, t, o).R[X], k = g(KO2(s), t, o).R[X];
    let a = 0, b = 0; for (const p of OTHER5) { const d = r.c11[p] - k.c11[p]; b += d; if (d < 0) a += d; }
    dec.push(a); net.push(b); kd.push(r.c11.kojo - k.c11.kojo);
    if (b !== -(r.c11.kojo - k.c11.kojo)) throw new Error('差し引き≠−工場');
  }
  return `${rng(dec)}｜${rng(net)}`;
}
for (const s of ['mJ1', 'T_mJ1', 'P3a', 'P4b', 'm2r', 'm1m2r', 'V_A_m8_mid', 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', 'P6_P4b_s030', 'P6_m2r_s030', 'P6_A_m8_mid_s030', 'T_mJx_P'])
  P(`- ${s}：T ${push(s, 'T')}・A ${push(s, 'A')}`);
// 恒等式の数え
let idn = 0, idbad = 0;
for (const s of all.filter(s => !['KO2', 'T_KO2'].includes(s))) for (const X of ['T', 'A', 'B', 'H']) for (const t of J.TI) for (const o of J.SO) {
  const r = g(s, t, o).R[X], k = g(KO2(s), t, o).R[X]; if (!r || !k) continue; idn++;
  let b = 0; for (const p of OTHER5) b += r.c11[p] - k.c11[p]; if (b !== -(r.c11.kojo - k.c11.kojo)) idbad++;
}
P(`- 差し引き＝−工場25 の差：升 ${idn}・例外 ${idbad}`);
// ---- 9. 0v71.18
P('\n## 9章 out71 の 12・T/6・A/6・B上位/3');
for (const s of out71) P(`- ${s}：12＝${N[s].n12}・T ${N[s].nT}・A ${N[s].nA}・B上位 ${n12(s, ['B'], ['top'])}`);
P(`- hitM（20列）：P4b ${rng(col('P4b', r => r.hitM))}・P6_P4b_s030 ${rng(col('P6_P4b_s030', r => r.hitM))}・m2r ${rng(col('m2r', r => r.hitM))}・P6_m2r_s030 ${rng(col('P6_m2r_s030', r => r.hitM))}`);
console.log(out.join('\n'));
