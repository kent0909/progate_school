// cmp72.js — 版0.7.1 の検査役2人の台本の出力（chk71r.md・count71r.md・judge の q1〜q4.md）を、直し役の当てはめ（lib72.js）で出し直して行ごとに突き合わせる。
// 検査役の台本は呼ばない（出力の .md を読むだけ）。自分の数は lib72.js（＝lib71.js＋out71）と facts71b.js の暗記 (i) の数え方（top30 から）で出す。
// 突き合わせ：検査役の .md の「- 」「  - 」「| 」で始まる行（表の頭と区切りを除く）が、自分で出した同じ形の行の中にあるか。
// 使い方：node cmp72.js > cmp72.md   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib72.js');
const { pc2, cell2, cols, row, median, names } = L;
const AN = path.join(__dirname, '..');
const DOCS = path.join(AN, '..');
const rng = a => `${median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
const f = v => (v == null ? '—' : String(v));
const ex = s => L.has(s) && L.full(s);
const all = L.allSets().sort();
const dirOf = s => (L.row(s, '79', 6).dir === 'out71' ? 'out71' : 'out7');
const out7 = all.filter(s => dirOf(s) === 'out7'), out71 = all.filter(s => dirOf(s) === 'out71');
const n12 = (s, Xs = ['T', 'A'], rds = ['top', 'pos'], opt) => (ex(s) ? pc2(s, Xs, rds, L.MODES, opt) : null);
const col = (s, fn) => cols(s).map(fn);
const KO2 = s => L.ko2of(s);
const OTHER5 = L.NON_M5;
const mine = {};
const M = (k, s) => (mine[k] = mine[k] || []).push(s);

// ---------- chk71r.md ----------
{
  const K = 'chk71r';
  const P = s => M(K, s);
  const ins = L.allSets(); // 検査役と同じ読みの順（out7 のあとに out71）
  P(`- 読んだ組（形を含む）${ins.length}`);
  const forms = ins.filter(s => !/^(F_)?(T_)?K0$/.test(s) && ex(s));
  let both = 0, tpos = 0, bpos = 0; const chg = [];
  for (const s of forms) { const nT = n12(s, ['T']), nB = n12(s, ['B']), nA = n12(s, ['A']); if (nT > 0) tpos++; if (nB > 0) bpos++; if (nT > 0 && nB > 0) both++; if (nB > 0) chg.push(`${s}（T ${nT}・A ${nA}・B ${nB}）`); }
  P(`- 20列そろった組（K0 を除く）${forms.length}・T で1つ以上 ○ ${tpos}・B で1つ以上 ○ ${bpos}・両方 ${both}`);
  P(`- B で1つ以上 ○ の組（18 と 12 で数が変わる組）：${chg.join('・')}`);
  const t12 = forms.filter(s => n12(s) === 12);
  P(`- 12/12 の組：${t12.join('・')}（${t12.length}）`);
  for (const s of ['T_KO2', 'T_K0', 'T_mJ1', 'T_P3a', 'T_P4b', 'T_m2r', 'T_m1r', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'T_V_C4_cD_k075', 'T_mJx_P', 'KO2', 'm2r', 'm1r', 'V_A_m8_mid']) {
    const c = cols(s); const q = c.map(r => L.four(r, 'B', 'top'));
    P(`| ${s} | ${rng(c.map(r => r.rd.B.mTop))} | ${q.filter(x => !x.h1).length} | ${q.filter(x => !x.h2).length} | ${q.filter(x => !x.k).length} | ${q.filter(x => !x.m).length} | ${n12(s, ['B'])}/6 |`);
  }
  const G = ['mJ1', 'P3a', 'P3b', 'P4b', 'm2r', 'm1r', 'mJx_P', 'mJx_R', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'];
  const tab = {};
  for (const b of G) { const r = [b, 'F_' + b, 'T_' + b, 'F_T_' + b].flatMap(s => [n12(s, ['T']), n12(s, ['A'])]); tab[b] = r; P(`| ${b} | ${r.map(f).join(' | ')} |`); }
  const fam = { mJ: ['mJ1', 'P3a', 'P3b', 'P4b', 'm2r'], m8: ['V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'] };
  for (const [k, i] of [['元較正A', 1], ['元固定A', 3], ['直較正A', 5], ['直固定A', 7], ['元較正T', 0], ['直較正T', 4]])
    P(`- ${k}：mJ 系（mJ1・P3a・P3b・P4b・m2r）で 6/6 の組 ${fam.mJ.filter(b => tab[b][i] === 6).length}/5・m8 の5組で 6/6 ${fam.m8.filter(b => tab[b][i] === 6).length}/5`);
  const m8b = [...new Set(all.map(s => s.replace(/^F_/, '').replace(/^T_/, '')))].filter(b => /m8/.test(b) || b === 'V_C4_cD_k075').sort();
  const h = {}, order = [];
  for (const b of m8b) { const a = n12('T_' + b, ['A']), t = n12('T_' + b, ['T']); if (!(a in h)) order.push(a); h[a] = (h[a] || 0) + 1; P(`- ${b}：A ${f(a)}・T ${f(t)}`); }
  // 検査役の書き方（オブジェクトの鍵の順：数の鍵は小さい順、null は後）に合わせる
  const keys = Object.keys(h).sort((x, y) => (x === 'null') - (y === 'null') || +x - +y);
  P(`- m8 を含む組 ${m8b.length}。勧め全部の数の分かれ：${keys.map(k => `${k}→${h[k]}組`).join('・')}`);
  const mjb = ['mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'mJo_F', 'mJo_P', 'mJo_X', 'mJo_R', 'mJo_C', 'mJx_F', 'mJx_P', 'mJx_X', 'mJx_R', 'mJx_C'];
  const hj = {}; for (const b of mjb) { const a = n12('T_' + b, ['A']); hj[a] = (hj[a] || 0) + 1; }
  P(`- mJ の系統（mJ1・P3・P4・部分形10）${mjb.length}組の勧め全部の分かれ：${Object.keys(hj).sort((x, y) => +x - +y).map(k => `${k}→${hj[k]}組`).join('・')}`);
  for (const s of ['m1r', 'T_m1r', 'F_m1r', 'F_T_m1r']) { const c = cols(s);
    P(`- ${s}：T の M 上位30% ${rng(c.map(r => r.rd.T.mTop))}・⑪m（≧2）○ の列 ${c.filter(r => L.four(r, 'T', 'top').m).length}/20・A の M ${rng(c.map(r => r.rd.A.mTop))}・12 ${n12(s)}（T ${n12(s, ['T'])}・A ${n12(s, ['A'])}）`); }
  for (const s of ['T_mJ1', 'T_P3a', 'T_P4b', 'T_m2r', 'T_m1r', 'T_mJx_P', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'T_V_C3_m4r07_m8k05', 'T_V_C4_cD_k075', 'T_V_C4_floor_m8k075']) {
    const n = names(s); P(`- ${s}：いつも ${n.always.length}（${n.always.join('・')}）・救える ${n.rescue.length}（${n.rescue.join('・')}）`); }
  // 7章：0v71.7 の問いの下書き（設計書の行番号は版0.7.2 で動くので、行の列を除いて突き合わせる）
  const D = fs.readFileSync(path.join(DOCS, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
  const h71 = D.findIndex(l => /^### 0v71\.7 /.test(l));
  const st = D.findIndex((l, i) => i > h71 && l.startsWith('> | 道 |'));
  const cnt = x => x.split('。').map(y => y.trim()).filter(Boolean).length;
  for (let i = st + 2; i < D.length && D[i].startsWith('> | '); i++) {
    const c = D[i].split('|').map(x => x.trim());
    P(`| 行 | ${c[1].slice(0, 2)} | ${cnt(c[4])} | ${cnt(c[5])} | ${/仕組みではない|仕組みは足さない/.test(D[i]) ? 'あり' : 'なし'} | ${(D[i].match(/11\/17|11\/25|12\/4/g) || []).join('・') || 'なし'} |`);
  }
  const PL = fs.readFileSync(path.join(AN, 'stationmap-kojo-draft', 'PLAN.md'), 'utf8').split('\n');
  PL.forEach((l, i) => { if (/^\| m8 \|/.test(l)) P(`- PLAN.md:${i + 1}：${l.slice(0, 160)}…`); });
  for (const s of ['KO2', 'T_KO2']) P(`- ${s}：` + ['T', 'A'].map(X => ['top', 'pos'].map(r => `${X}${r === 'top' ? '上位' : '黒字'} ` + L.MODES.map(m => cell2(s, X, r, m)).join('/')).join('・')).join('・'));
  for (const s of ['T_mJ1', 'T_P4b', 'T_m2r']) P(`- ${s} の A /6：そのまま ${n12(s, ['A'])}・H1m を外す ${n12(s, ['A'], ['top', 'pos'], { h1max: 99 })}・H1m と H2m を外す ${n12(s, ['A'], ['top', 'pos'], { h1max: 99, h2off: true })}`);
}

// ---------- count71r.md（論証の検査書の表の数え。検査書を自分で数える） ----------
{
  const K = 'count71r'; const P = s => M(K, s);
  const A = fs.readFileSync(path.join(DOCS, 'audit', 'STATIONMAP-KOJO-v071-reasoning.md'), 'utf8').split('\n');
  const R = []; const W = [];
  for (const l of A) { const c = l.split('|').map(x => x.trim()); if (/^R\d+$/.test(c[1] || '')) R.push(c); if (/^W\d+$/.test(c[1] || '') && /^(直った|一部|直っていない)$/.test(c[2] || '')) W.push(c); }
  const ids = R.map(c => c[1]);
  P(`- 結論の行（R）：${R.length}・番号の重なり ${ids.length - new Set(ids).size}`);
  const cntBy = k => { const o = {}; for (const c of R) o[c[k]] = (o[c[k]] || 0) + 1; return o; };
  const v = cntBy(4), d = cntBy(5);
  P(`- 判定：${Object.keys(v).sort().map(k => `${k} ${v[k]}`).join('・')}`);
  P(`- 言い過ぎの向き：${Object.keys(d).sort().map(k => `${k} ${d[k]}`).join('・')}`);
  P(`  - 楽観の行：${R.filter(c => c[5] === '楽観').map(c => c[1]).join('・')}`);
  P(`  - 悲観の行：${R.filter(c => c[5] === '悲観').map(c => c[1]).join('・')}`);
  const em = R.filter(c => c[4] === '言えない' && (!c[7] || c[7] === '—'));
  P(`- 「言えない」で「言うために要るもの」が空か「—」の行：${em.length ? em.map(c => c[1]).join('・') : 'なし'}（言えない ${v['言えない']} 行）`);
  const em2 = R.filter(c => c[4] === '範囲を限れば言える' && c[7] === '—');
  P(`- 「範囲を限れば言える」で「言うために要るもの」が「—」の行：${em2.length ? em2.map(c => c[1]).join('・') : 'なし'}`);
  const wn = W.map(c => +c[1].slice(1)); const miss = []; for (let i = 1; i <= 38; i++) if (!wn.includes(i)) miss.push('W' + i);
  P(`- W の行：${W.length}・抜けた番号 ${miss.length ? miss.join('・') : 'なし'}`);
  const wv = {}; for (const c of W) wv[c[2]] = (wv[c[2]] || 0) + 1;
  P(`- W の判定：${Object.keys(wv).sort().map(k => `${k} ${wv[k]}`).join('・')}`);
  P(`  - 一部の行：${W.filter(c => c[2] === '一部').map(c => c[1]).join('・')}`);
}

// ---------- judge q1.md ----------
{
  const K = 'q1'; const P = s => M(K, s);
  P(`- 組：out7 ${out7.length}・out71 ${out71.length}`);
  const N = {}; for (const s of all) N[s] = { n12: n12(s), n18: n12(s, ['T', 'A', 'B']), nT: n12(s, ['T']), nA: n12(s, ['A']), nB: n12(s, ['B']) };
  P(`- out7 で 12/12：${out7.filter(s => N[s].n12 === 12).join('・')}（${out7.filter(s => N[s].n12 === 12).length}）`);
  P(`- out71 で 12/12：${out71.filter(s => N[s].n12 === 12).join('・')}（${out71.filter(s => N[s].n12 === 12).length}）`);
  P(`- 18/18 の組：${all.filter(s => N[s].n18 === 18).length}`);
  const cand = out7.filter(s => s !== 'K0' && s !== 'T_K0');
  P(`- out7 の基準 K0・T_K0 を除いた組 ${cand.length}。T で1つ以上 ○ かつ B で1つ以上 ○：${cand.filter(s => N[s].nT > 0 && N[s].nB > 0).length}`);
  P(`- 18 と 12 が違う組（B に ○ がある組）：${all.filter(s => N[s].n18 !== N[s].n12).join('・')}`);
  for (const b of ['KO2', 'mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm2r', 'm1r', 'm1m2r', 'mJo_F', 'mJx_F', 'mJo_P', 'mJx_P', 'mJx_R', 'mJx_C', 'mJx_X', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075', 'V_C3_m7e05_m8k05', 'V_C3_m7e0_m8k05', 'V_B_m4m7_mid'])
    P(`- ${b}：${[b, 'F_' + b, 'T_' + b, 'F_T_' + b].map(s => (ex(s) ? N[s].n12 : '—')).join('・')}`);
  for (const s of out71.filter(s => /^T_mJ[ox]_/.test(s))) P(`- ${s}：12＝${N[s].n12}・T ${N[s].nT}・A ${N[s].nA}`);
  P(`- 直較正で 12/12 の部分形：${out71.filter(s => /^T_mJ[ox]_/.test(s) && N[s].n12 === 12).join('・')}`);
  for (const s of ['KO2', 'T_KO2']) { const r = []; for (const X of ['T', 'A', 'B']) for (const rd of ['top', 'pos']) r.push(`${X}${rd === 'top' ? '上位' : '黒字'} ${L.MODES.map(m => cell2(s, X, rd, m)).join('/')}`); P(`- ${s}：${r.join('・')}`); }
  const mt = (s, X) => rng(col(s, r => r.rd[X].mTop));
  for (const s of ['K0', 'KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P4b', 'T_P4b', 'T_m2r', 'mJx_X', 'T_mJx_P', 'T_mJx_X', 'T_mJx_R', 'T_mJx_C', 'V_A_m8_mid', 'T_V_A_m8_mid'])
    P(`- ${s}：T ${mt(s, 'T')}・A ${mt(s, 'A')}・B ${mt(s, 'B')}・A で9越え ${col(s, r => (r.rd.A.mTop > 9 ? 1 : 0)).reduce((a, b) => a + b)}/20`);
  let nzMed = 0; const nzCol = [];
  for (const s of all.filter(s => !['KO2', 'T_KO2', 'K0', 'T_K0'].includes(s))) {
    let any = false; const c = cols(s), k = cols(KO2(s));
    for (const X of ['T', 'A']) { const d = c.map((r, i) => r.rd[X].wTop - k[i].rd[X].wTop); if (median(d) !== 0) nzMed++; if (d.some(v => v !== 0)) any = true; }
    if (any) nzCol.push(s);
  }
  P(`- 差の中央が0でない（組×並べ方。out7＋out71）：${nzMed}`);
  P(`- 0でない列のある組：${nzCol.length}（out7 だけ ${nzCol.filter(s => out7.includes(s)).length}、うち P6 ${nzCol.filter(s => /^(F_)?P6_/.test(s) && out7.includes(s)).length}）：${nzCol.join('・')}`);
  const wdiff = s => { const c = cols(s), k = cols(KO2(s)); return rng(c.map((r, i) => r.rd.T.wMed - k[i].rd.T.wMed)); };
  P(`- 湾岸の利益の中央（T、万）：mJ1 ${rng(col('mJ1', r => r.rd.T.wMed))}・KO2 ${rng(col('KO2', r => r.rd.T.wMed))}・差 ${wdiff('mJ1')}`);
  P(`- M の利益の中央（T、万）：KO2 ${rng(col('KO2', r => r.rd.T.mMed))}・mJ1 ${rng(col('mJ1', r => r.rd.T.mMed))}・T_mJ1 ${rng(col('T_mJ1', r => r.rd.T.mMed))}`);
  // 5章：名の順は検査役の数え方（列の順に初めて出た順）に合わせず、集合で突き合わせる → 行の形は同じだが名の並びが違いうるので、名を並べかえた行も作る
  for (const s of ['mJ1', 'T_mJ1', 'V_A_m8_mid', 'T_V_A_m8_mid', 'P3a', 'T_P3a', 'T_m2r', 'T_m1r', 'P4b', 'T_P4b', 'T_P4a', 'T_mJx_P']) {
    const cT = L.nameCols(s, 'T'), cA = L.nameCols(s, 'A');
    const always = Object.keys(cT).filter(n => cT[n] === 20), save = Object.keys(cA).filter(n => cA[n] >= 10 && (cT[n] || 0) <= 5);
    P(`- ${s}：T で1列以上 ${Object.keys(cT).length}・A で1列以上 ${Object.keys(cA).length}・T で20列 ${always.length}（${always.join('・')}）・救える（A≧10・T≦5）${save.length}（${save.join('・')}）`);
  }
  const cm = L.nameCols('mJ1', 'T'), ct = L.nameCols('T_mJ1', 'T');
  P(`- mJ1 の T の名と列：${Object.entries(cm).map(([k, v]) => k + ' ' + v).join('・')}`);
  P(`- T_mJ1 の T の名と列：${Object.entries(ct).map(([k, v]) => k + ' ' + v).join('・')}`);
  for (const s of ['P3a', 'P3b', 'T_P3a', 'T_P3b', 'F_P3a', 'F_T_P3a']) {
    const c = X => col(s, r => (r.rd[X].p3 && r.rd[X].p3.restTop > 0 ? 1 : 0)).reduce((a, b) => a + b);
    P(`- ${s}：T ${c('T')}/20・A ${c('A')}/20・B ${c('B')}/20（B の restTop 中央 ${median(col(s, r => r.rd.B.p3.restTop))}）・住工混在の数 ${row(s, '79', 6).rd.T.p3.n}`);
  }
  for (const b of ['mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm2r', 'm1r', 'mJo_F', 'mJx_F', 'mJx_P', 'mJx_R', 'mJx_C', 'mJx_X', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075']) {
    const T = 'T_' + b; const nn = (s, Xs) => (ex(s) ? n12(s, Xs) : '—');
    const af = ex(T) && row(T, '79', 6).afix ? rng(col(T, r => r.afix.mTop)) : '—';
    P(`| ${b} | ${nn(T, ['A'])} | ${nn(T, ['T'])} | ${nn(b, ['A'])} | ${nn('F_T_' + b, ['A'])} | ${nn('F_' + b, ['T', 'A'])} | ${nn(T, ['T', 'A'])} | ${af} |`);
  }
  const rec = all.filter(s => /^T_/.test(s) && !/^T_(K0|KO2)$/.test(s) && n12(s, ['A']) > 0);
  P(`- 直較正・A で1つ以上 ○ の組（T_ の名）：${rec.map(s => s + ' ' + n12(s, ['A'])).join('・')}（${rec.length}）`);
  const push = (s, X) => { const p = L.pushOut(s, X); return `${p.dec[0]}（${p.dec[1]}〜${p.dec[2]}）｜${p.net[0]}（${p.net[1]}〜${p.net[2]}）`; };
  for (const s of ['mJ1', 'T_mJ1', 'P3a', 'P4b', 'm2r', 'm1m2r', 'V_A_m8_mid', 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', 'P6_P4b_s030', 'P6_m2r_s030', 'P6_A_m8_mid_s030', 'T_mJx_P'])
    P(`- ${s}：T ${push(s, 'T')}・A ${push(s, 'A')}`);
  let idn = 0, idbad = 0;
  for (const s of all.filter(s => !['KO2', 'T_KO2'].includes(s))) for (const X of ['T', 'A', 'B', 'H']) for (const r of cols(s)) {
    const k = row(KO2(s), r.tier, r.seed); if (!r.rd[X] || !k || !k.rd[X]) continue; idn++;
    let b = 0; for (const a of OTHER5) b += r.rd[X].c11[a] - k.rd[X].c11[a]; if (b !== -(r.rd[X].c11.kojo - k.rd[X].c11.kojo)) idbad++;
  }
  P(`- 差し引き＝−工場25 の差：升 ${idn}・例外 ${idbad}`);
  for (const s of out71) P(`- ${s}：12＝${N[s].n12}・T ${N[s].nT}・A ${N[s].nA}・B上位 ${n12(s, ['B'], ['top'])}`);
  P(`- hitM（20列）：P4b ${rng(col('P4b', r => r.hitM))}・P6_P4b_s030 ${rng(col('P6_P4b_s030', r => r.hitM))}・m2r ${rng(col('m2r', r => r.hitM))}・P6_m2r_s030 ${rng(col('P6_m2r_s030', r => r.hitM))}`);
}

// ---------- judge q2.md ----------
// 暗記 (i)：facts71b.js 3章と同じ数え方（top30 の文字から。seed 6 で上位30% の世界の多い2か所、同じ数は全部の取り方）
const cnt36 = ch => parseInt(ch, 36);
function memo(set, t, g) {
  const r6 = row(set, t, 6);
  const idx = [...r6.grp].map((c, i) => (c === g ? i : -1)).filter(i => i >= 0);
  const vals = idx.map(i => ({ i, v: cnt36(r6.top30[i]) })).sort((a, b) => b.v - a.v);
  const v2 = vals[1].v, sure = vals.filter(x => x.v > v2), tie = vals.filter(x => x.v === v2), need = 2 - sure.length;
  const combos = []; const pick = (st, acc) => { if (acc.length === need) { combos.push(acc); return; } for (let j = st; j < tie.length; j++) pick(j + 1, [...acc, tie[j]]); };
  pick(0, []);
  const hits = combos.map(cb => { const ch = [...sure, ...cb].map(x => x.i); let h = 0; for (const s of [18, 30, 42, 54]) { const r = row(set, t, s); for (const i of ch) h += cnt36(r.top30[i]); } return 100 * h / 96; });
  return [Math.min(...hits), Math.max(...hits)];
}
{
  const K = 'q2'; const P = s => M(K, s);
  for (const [X, rd, t] of [['T', 'top', '45'], ['A', 'top', '214']]) {
    const b = L.SEEDS.map(o => `${o}:${L.brokeList2('mJ1', t, o, X, 'w').join('+') || '0'}`).join(' ');
    const four = L.SEEDS.map(o => (L.fourOk(row('mJ1', t, o), X, rd) ? '○' : '×')).join('');
    P(`- ${X}${rd} ${t}：段の比を満たす ${L.tierOk2('mJ1', t, X, rd, 'w')}・⑪5 を外すと ${L.tierOk2('mJ1', t, X, rd, 'w', { no5: true })}・4本 ${four}・壊れ ${b}`);
  }
  const c18 = (s, o) => n12(s, ['T', 'A', 'B'], ['top', 'pos'], o);
  P(`- mJ1 の18：${c18('mJ1')}→⑪5 を外すと ${c18('mJ1', { no5: true })}（T ${n12('mJ1', ['T'])}→${n12('mJ1', ['T'], ['top', 'pos'], { no5: true })}・A ${n12('mJ1', ['A'])}→${n12('mJ1', ['A'], ['top', 'pos'], { no5: true })}）`);
  { const c = cols('P6_mJ1_s030'); P('- ' + OTHER5.map(a => `${a} ${median(c.map(r => r.rd.T.c11[a] - row('KO2', r.tier, r.seed).rd.T.c11[a]))}`).join('・')); }
  for (const s of ['mJ1', 'T_mJ1']) P(`- ${s}：全列 ${rng(col(s, r => r.hitM))}・seed 6 だけ ${rng(L.TIERS.map(t => row(s, t, 6).hitM))}`);
  const mm = m => (Math.round(m[0]) === Math.round(m[1]) ? `${Math.round(m[0])}` : `${Math.round(m[0])}〜${Math.round(m[1])}`);
  for (const s of ['mJ1', 'T_mJ1', 'P6_mJ1_s030']) P(`- ${s}（2.14・4.5・6.5・7.9）：${L.TIERS.map(t => mm(memo(s, t, 'm'))).join('・')}`);
  const jobs = fs.readFileSync(path.join(AN, 'stationmap-kojo-draft', 'out7', 'jobs7.txt'), 'utf8').split('\n').filter(Boolean);
  const by = {}; for (const l of jobs) { const n = l.split(' ')[0].replace(/_s(214|45|65|79)_so\d+$/, ''); const j = JSON.parse(l.slice(l.indexOf('{'))); const k = JSON.stringify(j.mix || {}); (by[k] = by[k] || new Set()).add(n); }
  for (const m of ['{"m4":{"r":0.7}}', '{"m7":{"e":0.5}}', '{"m8":{"k":0.5}}', '{"m4":{"r":0.7},"m7":{"e":0.5}}', '{"m4":{"r":0.7},"m7":{"e":0}}']) P(`- mix ${m}：${by[m] ? [...by[m]].join('・') : '0組'}`);
  const r0 = row('KO2', '45', 6); const nAt = {}; const G = { s: 'shogyo', t: 'shoten', j: 'jutaku', o: 'office', h: 'hanka' };
  for (const c of r0.grp) if (G[c]) nAt[G[c]] = (nAt[G[c]] || 0) + 1;
  const mg = (r, X) => Math.min(...OTHER5.map(a => r.rd[X].c11[a] - Math.max(2, Math.ceil(0.1 * nAt[a]))));
  let n = 0, bad = 0; for (const s of out7) for (const r of cols(s)) for (const X of ['T', 'A']) { n++; if ((mg(r, X) >= 0) !== !!r.rd[X].ok5) bad++; }
  P(`- out7 の升（出力×T・A）${n}・「余白≧0」と ok5 の食い違い ${bad}`);
  P(`- K0：T ${rng(col('K0', r => mg(r, 'T')))}・T_K0：T ${rng(col('T_K0', r => mg(r, 'T')))}・mJ1：T ${rng(col('mJ1', r => mg(r, 'T')))}・K0 の ok5 ○ ${col('K0', r => (r.rd.T.ok5 ? 1 : 0)).reduce((a, b) => a + b)}/20`);
  P(`- K54 KO2 の kPos（T）：${rng(col('KO2', r => r.rd.T.kPos))}・kPos≧3 ${col('KO2', r => (r.rd.T.kPos >= 3 ? 1 : 0)).reduce((a, b) => a + b)}/20`);
  const cal = all.filter(s => !/^F_/.test(s) && !['KO2', 'T_KO2'].includes(s) && !/^P6_/.test(s));
  let lo = 9, hi = 0; const who = [];
  for (const s of cal) { const c = cols(s), k = cols(KO2(s)); c.forEach((r, i) => { const v = r.Pref / k[i].Pref; if (v < lo) { lo = v; who[0] = s; } if (v > hi) { hi = v; who[1] = s; } }); }
  P(`- P6 を除く較正の形 ${cal.length}組：${lo.toFixed(4)}（${who[0]}）〜${hi.toFixed(4)}（${who[1]}）`);
  const cal7 = cal.filter(s => dirOf(s) === 'out7'); lo = 9; hi = 0;
  for (const s of cal7) { const c = cols(s), k = cols(KO2(s)); c.forEach((r, i) => { const v = r.Pref / k[i].Pref; lo = Math.min(lo, v); hi = Math.max(hi, v); }); }
  P(`- out7 だけ ${cal7.length}組：${lo.toFixed(4)}〜${hi.toFixed(4)}`);
}

// ---------- judge q3.md ----------
{
  const K = 'q3'; const P = s => M(K, s);
  const c18 = (s, o) => n12(s, ['T', 'A', 'B'], ['top', 'pos'], o);
  const ch = all.filter(s => dirOf(s) === 'out7' && c18(s) !== c18(s, { no5: true }));
  P(`- ⑪5 を外して 18 の数が変わる組（out7）：${ch.length}：${ch.map(s => `${s} ${c18(s)}→${c18(s, { no5: true })}`).join('・')}`);
  P(`- ⑪5 を外して減る組：${all.filter(s => c18(s) > c18(s, { no5: true })).length}`);
  P('- T_P3a の A 上位 7.9（書き手のまま）seed ごと：' + L.SEEDS.map(o => `${o}:4本${L.fourOk(row('T_P3a', '79', o), 'A', 'top') ? '○' : '×'}/壊れ${L.brokeList2('T_P3a', '79', o, 'A', 'w').join('+') || '0'}`).join(' ') + `・段の比を満たす ${L.tierOk2('T_P3a', '79', 'A', 'top', 'w')}`);
  for (const s of ['T_mJ1', 'T_P4b', 'T_P4a', 'T_m2r', 'T_P3a', 'T_mJx_P'])
    P(`  - ${s}：${[{}, { h1max: 99 }, { h2off: true }, { h1max: 99, h2off: true }].map(o => n12(s, ['A'], ['top', 'pos'], o)).join('／')}・A で H2m が × の列 ${col(s, r => (L.four(r, 'A', 'top').h2 ? 0 : 1)).reduce((a, b) => a + b)}/20`);
  for (const s of ['T_mJ1', 'T_P4b']) P(`  - ${s}：≦10 ${L.MODES.map(m => cell2(s, 'A', 'top', m, { h1max: 10 })).join('/')}｜≦11 ${L.MODES.map(m => cell2(s, 'A', 'top', m, { h1max: 11 })).join('/')}`);
  const A2 = { alt2: true };
  for (const s of ['T_mJx_P', 'T_mJx_R', 'T_mJx_C', 'T_mJx_X', 'T_mJ1', 'T_P4b', 'T_V_A_m8_mid', 'P6_P4b_s010', 'P6_m2r_s010', 'P6_A_m8_mid_s010', 'P6_A_m8_mid_s020'])
    P(`  - ${s}：12 ${n12(s)}→${n12(s, ['T', 'A'], ['top', 'pos'], A2)}・A/6 ${n12(s, ['A'])}→${n12(s, ['A'], ['top', 'pos'], A2)}`);
  P(`  - 12/12 の組（全部）：そのまま ${all.filter(s => n12(s) === 12).join('・')}｜読みかえ ${all.filter(s => n12(s, ['T', 'A'], ['top', 'pos'], A2) === 12).join('・')}`);
}

// ---------- judge q4.md（K32） ----------
{
  const K = 'q4'; const P = s => M(K, s);
  const ATT = ['w', 'o', 's', 't', 'j', 'h']; const TL = L.TNAME; const mid = r => (r[0] + r[1]) / 2;
  const V = [...new Set(out7.filter(s => /^V_/.test(s)))];
  const rows = ['KO2', 'mJ1', 'm1r', 'm2r', 'm1m2r', 'P3a', 'P3b', 'P4a', 'P4b', ...V, 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', ...['C', 'F', 'P', 'R', 'X'].flatMap(x => ['mJo_' + x, 'mJx_' + x])];
  const base = {}; for (const t of L.TIERS) base[t] = median(ATT.map(a => mid(memo('KO2', t, a))));
  P(`- 行 ${rows.length}（V_ ${V.length}）・基準（KO2、6属性の中央）：${L.TIERS.map(t => TL[t] + ' ' + base[t].toFixed(1)).join('・')}`);
  let neg = 0; const pos = [];
  for (const s of rows) { const d = L.TIERS.map(t => mid(memo(s, t, 'm')) - base[t]); const p = L.TIERS.filter((t, i) => d[i] > 0); if (p.length) pos.push(`${s}（${p.map(t => TL[t]).join(',')}）`); else neg++; }
  P(`- 4つとも0以下 ${neg}・正が1つ以上 ${pos.length}：${pos.join('・')}`);
  P(`- mJ1 の M：${L.TIERS.map(t => memo('mJ1', t, 'm').map(x => Math.round(x)).join('〜')).join('・')}`);
}

// ---------- 突き合わせ ----------
const SRC = { chk71r: path.join(AN, 'stationmap-kojo-v071-reasoning', 'chk71r.md'), count71r: path.join(AN, 'stationmap-kojo-v071-reasoning', 'count71r.md'),
  q1: path.join(AN, 'stationmap-kojo-v071-judge', 'q1.md'), q2: path.join(AN, 'stationmap-kojo-v071-judge', 'q2.md'), q3: path.join(AN, 'stationmap-kojo-v071-judge', 'q3.md'), q4: path.join(AN, 'stationmap-kojo-v071-judge', 'q4.md') };
// 見出しの行（数のない文の行）は突き合わせから外し、数だけ出す
const PROSE = [/^- A の6升（直較正）：線なし/, /^- H1m を ≦10・≦11 にした/, /^- 感度：「余白2」を/];
// 「判定：a 1・b 2」の形は、項目の順だけの違いを並べかえてから比べる
const sortList = s => (/^- (判定|言い過ぎの向き|W の判定)：/.test(s) ? s.replace(/：(.*)$/, (m, x) => '：' + x.split('・').sort().join('・')) : s);
const normName0 = s => s.replace(/（([^（）]*)）/g, (m, x) => (x.includes('・') && !/[0-9]/.test(x) ? '（' + x.split('・').sort().join('・') + '）' : m));
const normName = s => sortList(normName0(s));
const out = [];
const p = s => out.push(s);
p('# cmp72（検査役2人の台本の出力と、直し役の当てはめで出し直した行の突き合わせ。`node cmp72.js > cmp72.md`）');
p('- 突き合わせる行：検査役の .md の「- 」「  - 」「| 」で始まる行（表の頭・区切りを除く）。名の並びだけの違い（括弧の中の「・」区切りの名）は、名を並べかえてから比べる。chk71r の7章（問いの下書きの文の数）は設計書の行番号が版0.7.2 で動くので、行番号の列を「行」に置きかえて比べる。');
let tot = 0, totBad = 0;
const diffs = [];
for (const [k, file] of Object.entries(SRC)) {
  const theirs = fs.readFileSync(file, 'utf8').split('\n').filter(l => /^(- |  - |\| )/.test(l) && !/^\|[-| ]+\|$/.test(l) && !/^\| (組|行|道|形の組|#) \|/.test(l))
    .map(l => (k === 'chk71r' && /^\| \d+ \| [A-K]\. \|/.test(l) ? l.replace(/^\| \d+ \|/, '| 行 |') : l));
  const prose = theirs.filter(l => PROSE.some(re => re.test(l)));
  const num = theirs.filter(l => !PROSE.some(re => re.test(l)));
  const set = new Set((mine[k] || []).map(normName));
  const bad = num.filter(l => !set.has(normName(l)));
  tot += num.length; totBad += bad.length;
  p(`- ${k}：検査役の行 ${theirs.length}（うち数のない見出しの行 ${prose.length}）・数の行 ${num.length}・自分の行に同じものがない ${bad.length}`);
  for (const b of bad) diffs.push(`${k}：${b.slice(0, 220)}`);
}
p(`- 合計：検査役の数の行 ${tot}・違い ${totBad}`);
if (diffs.length) { p(''); p('## 違いの行'); for (const d of diffs) p(`- ${d}`); }
console.log(out.join('\n'));
