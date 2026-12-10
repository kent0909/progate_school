// after71.js — PLAN.md 14章の420本（out71/）の数え。版0.7.1 の直し役の台本。
// 当てはめは lib71.js（out7 の 4,060本で設計書 0v7.5 の表と升1,005個の違い0を確かめた当てはめ）をそのまま使う。
// 壊れの相手は同じ地図の K0・T_K0、押し出しの相手は KO2・T_KO2（どちらも out7 の出力。cache71.json）。
// out71 の出力は parse71.js と同じ抜き出し方で読み、メモリの上で cache71.json の db に足す（cache71.json は書きかえない）。
// 使い方：node after71.js > AFTER71.md   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib71');
const OUT = path.join(__dirname, 'out71');
const jobs = fs.readFileSync(path.join(__dirname, 'jobs71.txt'), 'utf8').split('\n').filter(l => l.trim()).map(l => l.split(' ')[0]);
const files = fs.readdirSync(OUT).filter(f => /_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/.test(f));
let noS7 = 0, read = 0;
for (const f of files) {
  const m = f.match(/^(.*)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/);
  const set = m[1], tier = m[2], seed = +m[3];
  const lines = fs.readFileSync(path.join(OUT, f), 'utf8').split('\n');
  const get = tag => { const l = lines.find(x => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  const s = get('SUMMARY'), s5 = get('SUMMARY5'), s7 = get('SUMMARY7');
  if (!s7) { noS7++; continue; }
  const rd = {};
  for (const k of ['T', 'H', 'A', 'B']) {
    const r = s7.read[k];
    if (!r) continue;
    rd[k] = { kTop: r.kTop, mTop: r.mTop, kPos: r.kPos, mPos: r.mPos, mNames: r.mNames, H2: r.H2raw,
      c13min: Math.min(...r.c13), lift: r.lift, ok5: r.ok5, c11: r.c11, mMed: r.mMed, wMed: r.wMed, wTop: r.wTop, p3: r.p3 };
  }
  L.db[`${set}|${tier}|${seed}`] = { set, tier, seed, mN: s5.mN, passB: s.kojo.passB, rd,
    afix: s7.afix ? { mTop: s7.afix.mTop } : null, perM: s5.perM, hitM: s5.hitM, Pref: s7.Pref, top30: s7.top30, grp: s7.grp };
  read++;
}
const out = [];
const p = x => out.push(x);
const full = set => L.TIERS.every(t => L.SEEDS.every(s => L.row(set, t, s)));
const rng = a => `${L.median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
const sets = [...new Set(jobs.map(j => j.replace(/_s(214|45|65|79)_so(6|18|30|42|54)$/, '')))];

p('# AFTER71 — PLAN.md 14章の420本（out71/）を回したあとの数（`node after71.js > AFTER71.md`）');
p(`- jobs71.txt の行 ${jobs.length}・出力 ${files.length}本・SUMMARY7 のない出力 ${noS7}・読んだ ${read}・20列そろった組 ${sets.filter(full).length}/${sets.length}`);
p('- 数え方は PLAN.md 14章の「読み方（回す前に決める）」のとおり：「通る」とは書かず、12（T・A）・勧め全部（直較正・A）・B の上位の数を並べる。');
p('');
p('## 1章 12（T・A）・勧め全部（A の6升）・T の6升・B 上位の3升の ○ の数');
p('| 組 | 地図・形 | 12 | A /6 | T /6 | B 上位 /3 | 比べる組（out7）の 12 |');
p('|---|---|---|---|---|---|---|');
const base = { T_mJo_F: 'mJo_F', T_mJx_F: 'mJx_F', T_mJo_P: 'mJo_P', T_mJo_X: 'mJo_X', T_mJo_R: 'mJo_R', T_mJo_C: 'mJo_C',
  T_mJx_P: 'mJx_P', T_mJx_X: 'mJx_X', T_mJx_R: 'mJx_R', T_mJx_C: 'mJx_C', L4b: 'P4b', T_L4b: 'T_P4b' };
for (const s of sets) {
  if (!full(s)) { p(`| ${s} | — | 20列そろわず | — | — | — | — |`); continue; }
  const b = base[s] || (s.startsWith('P6_') ? { P6_P4b: 'P4b', P6_m2r: 'm2r', P6_A_m8_mid: 'V_A_m8_mid' }[s.replace(/_s0[123]0$/, '')] : null);
  const form = /^T_/.test(s) ? '直較正' : '元較正';
  const n12 = L.passCount(s, ['T', 'A']), nA = L.passCount(s, ['A']), nT = L.passCount(s, ['T']), nB = L.passCount(s, ['B'], ['top']);
  const b12 = b && L.has(b) ? `${b} ${L.passCount(b, ['T', 'A'])}` : '—';
  p(`| ${s} | ${form} | ${n12} | ${nA} | ${nT} | ${nB} | ${b12} |`);
}
p('');
p('## 2章 升（上位・黒字 × T・A、⑬ 3通り「書き手のまま/余白2/⑬\'」）');
for (const s of sets.filter(full)) {
  p(`- ${s}：` + ['T', 'A'].map(X => ['top', 'pos'].map(r => `${X}${r === 'top' ? '上位' : '黒字'} ` + L.MODES.map(m => L.cell(s, X, r, m)).join('/')).join('・')).join('・'));
}
p('');
p('## 3章 M の上位30% の中央（20列）：T／A／B、A で M が9を越える列、救える名・いつも勝つ名');
p('| 組 | T | A | B | A で >9 の列 | 救える | いつも |');
p('|---|---|---|---|---|---|---|');
for (const s of sets.filter(full)) {
  const c = L.cols(s);
  const t = L.nameCols(s, 'T'), a = L.nameCols(s, 'A');
  const always = Object.values(t).filter(v => v === 20).length;
  const names = new Set([...Object.keys(t), ...Object.keys(a)]);
  const rescue = [...names].filter(n => (a[n] || 0) >= 10 && (t[n] || 0) <= 5).length;
  p(`| ${s} | ${rng(c.map(r => r.rd.T.mTop))} | ${rng(c.map(r => r.rd.A.mTop))} | ${rng(c.map(r => r.rd.B.mTop))} | ${c.filter(r => r.rd.A.mTop > Math.floor(r.mN / 2)).length}/20 | ${rescue} | ${always} |`);
}
p('');
p('## 4章 押し出し（0v71.3 の2つの定義。同じ地図・列・並べ方の KO2・T_KO2 との差の20列の中央（最小〜最大））');
p('| 組 | T 減りだけ | T 差し引き | A 減りだけ | A 差し引き |');
p('|---|---|---|---|---|');
for (const s of sets.filter(full)) {
  const T = L.pushOut(s, 'T'), A = L.pushOut(s, 'A');
  const f = x => `${x[0]}（${x[1]}〜${x[2]}）`;
  p(`| ${s} | ${f(T.dec)} | ${f(T.net)} | ${f(A.dec)} | ${f(A.net)} |`);
}
p('');
p('## 5章 暗記の線 H2m が × の列（T・A）と無作為の当たり hitM（20列の中央）');
for (const s of sets.filter(full)) {
  const c = L.cols(s);
  p(`- ${s}：H2m × T ${c.filter(r => !L.four(r, 'T', 'top').h2).length}/20・A ${c.filter(r => !L.four(r, 'A', 'top').h2).length}/20｜hitM ${rng(c.map(r => r.hitM))}`);
}
for (const s of ['P4b', 'm2r', 'V_A_m8_mid']) {
  const c = L.cols(s);
  p(`- （out7 の比べる組）${s}：H2m × T ${c.filter(r => !L.four(r, 'T', 'top').h2).length}/20・A ${c.filter(r => !L.four(r, 'A', 'top').h2).length}/20｜hitM ${rng(c.map(r => r.hitM))}`);
}
console.log(out.join('\n'));
