// facts71.js — 版0.7.1 の頭の結論・勧めを当てたときの表・押し出し・P3・名・面白さの数を out7 から出す。
// 使い方：node parse71.js && node facts71.js > facts71.md
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib71.js');
const { db, has, cols, cell, passCount, median, pushOut, nameCols, row } = L;
const p = s => console.log(s);
const bases = [...new Set(Object.values(db).map(r => r.set.replace(/^F_/, '').replace(/^T_/, '')))].sort();
const forms = b => [b, 'F_' + b, 'T_' + b, 'F_T_' + b];
const FN = ['元較正', '元固定', '直較正', '直固定'];
const fmt = v => (v == null ? '—' : String(v));
const rng = a => `${median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;

p('# facts71（版0.7.1 の直し役の台本 facts71.js の出力）');
p(`- 組（形を除いた名）${bases.length}・形を含めた組 ${new Set(Object.values(db).map(r => r.set)).size}・出力 ${Object.keys(db).length}本`);
p('- 当てはめは lib71.js（PLAN.md 12.1・13.1・7.3 の文から書いた）。設計書 0v7.5 の表との突き合わせは tablecmp71.md');
p('');

// 1章 数え方ごとの「通る」の数
p('## 1章 通る数：12（T・A）・18（T・A・B）・B だけ（6）・T だけ（6）・A だけ（6）。4つの形（元較正・元固定・直較正・直固定）');
p('| 組 | 12（T・A） | 18 | B だけ | T だけ | A だけ |');
p('|---|---|---|---|---|---|');
const tbl = {};
for (const b of bases) {
  if (b === 'K0') continue;
  const f = forms(b);
  const r = { n12: f.map(s => passCount(s, ['T', 'A'])), n18: f.map(s => passCount(s, ['T', 'A', 'B'])), nB: f.map(s => passCount(s, ['B'])), nT: f.map(s => passCount(s, ['T'])), nA: f.map(s => passCount(s, ['A'])) };
  tbl[b] = r;
  p(`| ${b} | ${r.n12.map(fmt).join('・')} | ${r.n18.map(fmt).join('・')} | ${r.nB.map(fmt).join('・')} | ${r.nT.map(fmt).join('・')} | ${r.nA.map(fmt).join('・')} |`);
}
p('');
// 形ごとの組の数え
const allForms = [];
for (const b of Object.keys(tbl)) forms(b).forEach((s, i) => { if (has(s)) allForms.push({ b, s, i, n12: tbl[b].n12[i], n18: tbl[b].n18[i], nB: tbl[b].nB[i], nT: tbl[b].nT[i] }); });
p(`- 形を含めた組（K0・T_K0 を除く）：${allForms.length}`);
p(`- 18/18 の組：${allForms.filter(x => x.n18 === 18).length}。18 の最大：${Math.max(...allForms.map(x => x.n18))}`);
p(`- 12/12（T・A の全部で通る）の組：${allForms.filter(x => x.n12 === 12).map(x => x.s).join('・')}（${allForms.filter(x => x.n12 === 12).length}）`);
p(`- T で1つ以上 ○ かつ B で1つ以上 ○ の組：${allForms.filter(x => x.nT > 0 && x.nB > 0).length}`);
p(`- B で1つ以上 ○ の組：${allForms.filter(x => x.nB > 0).map(x => `${x.s}（B ${x.nB}・T ${x.nT}）`).join('・')}`);
p(`- 18 から B を除くと数が変わる組（n18≠n12）：${allForms.filter(x => x.n18 !== x.n12).map(x => x.s).join('・')}`);
p('');

// 2章 書き手の勧め（6-2 較正・6-3 直した地図・6-12 A）を当てたとき
p('## 2章 書き手自身の勧めを当てたとき（6-2＝較正の形で合否、6-3＝直した地図、6-12＝並べ方 A を主に）');
p('- 列：「勧め全部」＝直較正・A の6升（⑬ 3通り×読み2通り）の ○ の数。ほかの列は勧めを1つずつ外した形（並べ方 T、元の地図、固定の形）の6升。「直較正 T＋A」は直較正の12。');
p('| 組 | 勧め全部（直較正・A） | 直較正・T（6-12 を外す） | 元較正・A（6-3 を外す） | 直固定・A（6-2 を外す） | 元固定・T＋A（3つとも外す） | 直較正 T＋A |');
p('|---|---|---|---|---|---|---|');
const KEY = ['KO2', 'mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm1r', 'm2r', 'm1m2r', 'mJo_F', 'mJx_F', 'mJx_P',
  'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'];
const rec = b => ({ all: passCount('T_' + b, ['A']), dT: passCount('T_' + b, ['T']), oA: passCount(b, ['A']), fA: passCount('F_T_' + b, ['A']), f0: passCount('F_' + b, ['T', 'A']), d12: passCount('T_' + b, ['T', 'A']) });
const recAll = {};
for (const b of Object.keys(tbl)) recAll[b] = rec(b);
for (const b of KEY) { const r = recAll[b]; p(`| ${b} | ${fmt(r.all)} | ${fmt(r.dT)} | ${fmt(r.oA)} | ${fmt(r.fA)} | ${fmt(r.f0)} | ${fmt(r.d12)} |`); }
p('');
p(`- 勧め全部で1つ以上 ○ の組（全組から）：${Object.entries(recAll).filter(([, r]) => r.all > 0).map(([b, r]) => `${b} ${r.all}`).join('・')}`);
p(`- 勧め全部で 6/6 の組：${Object.entries(recAll).filter(([, r]) => r.all === 6).map(([b]) => b).join('・')}（${Object.entries(recAll).filter(([, r]) => r.all === 6).length}）`);
p(`- 直較正の形がない組（勧め全部が数えられない）：${Object.entries(recAll).filter(([, r]) => r.all == null).map(([b]) => b).join('・')}`);
p('');

// 3章 M の上位30% の中央（T・A・B・Afix）と、A で H1m（9）を越える列
p('## 3章 M の上位30% の中央（20列）：T／A／B／Afix、A で 9 を越える列');
p('| 形の組 | T | A | B | Afix | A で >9 の列 |');
p('|---|---|---|---|---|---|');
const mTopRow = s => { const c = cols(s); return { T: rng(c.map(r => r.rd.T.mTop)), A: rng(c.map(r => r.rd.A.mTop)), B: c[0].rd.B ? rng(c.map(r => r.rd.B.mTop)) : '—', Af: c[0].afix ? rng(c.map(r => r.afix.mTop)) : '—', over: c.filter(r => r.rd.A.mTop > 9).length }; };
for (const s of ['K0', 'KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P3b', 'T_P3b', 'P4b', 'T_P4b', 'm2r', 'T_m2r', 'm1r', 'T_m1r', 'mJo_X', 'V_A_m8_mid', 'T_V_A_m8_mid', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C4_cD_k075', 'T_V_C4_cD_k075']) {
  if (!has(s)) continue; const r = mTopRow(s); p(`| ${s} | ${r.T} | ${r.A} | ${r.B} | ${r.Af} | ${r.over}/20 |`);
}
p('');

// 4章 押し出し：2つの定義
p('## 4章 押し出し（M でない5属性＝商業・商店街・住宅地・事務所・繁華街の上位30% の、同じ地図・列・並べ方の KO2 との差の、20列の中央（最小〜最大））');
p('- 減りだけ＝減った属性の減りだけを足す。差し引き＝5属性の差を全部足す（増えた属性も足す）。');
p('| 組 | T 減りだけ | T 差し引き | A 減りだけ | A 差し引き |');
p('|---|---|---|---|---|');
for (const s of ['mJ1', 'T_mJ1', 'P3a', 'P4b', 'm2r', 'm1m2r', 'V_A_m8_mid', 'V_C4_cD_k075', 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030']) {
  const t = pushOut(s, 'T'), a = pushOut(s, 'A');
  const f = x => `${x[0]}（${x[1]}〜${x[2]}）`;
  p(`| ${s} | ${f(t.dec)} | ${f(t.net)} | ${f(a.dec)} | ${f(a.net)} |`);
}
p('');

// 5章 mJ1 元較正の 4.5 の T 上位（書き手のまま）の壊れの中身、⑪5 を外したとき
p('## 5章 mJ1（元較正）：段の比ごとの壊れ（書き手のまま）と、⑪5 を外したとき');
for (const X of ['T', 'A']) for (const t of L.TIERS) {
  const br = L.SEEDS.map(s => `${s}:${L.brokeList('mJ1', t, s, X, 'w').join('+') || '0'}`).join(' ');
  const ok = L.tierOk('mJ1', t, X, 'top', 'w'), ok5 = L.tierOk('mJ1', t, X, 'top', 'w', { no5: true });
  p(`- ${X} 上位 ${L.TNAME[t]}：${ok ? '○' : '×'}（⑪5 を外すと ${ok5 ? '○' : '×'}）｜壊れ ${br}`);
}
const no5 = s => passCount(s, ['T', 'A', 'B'], ['top', 'pos'], L.MODES, { no5: true });
const inc = [];
for (const x of allForms) { const n = no5(x.s); if (n !== x.n18) inc.push(`${x.s} ${x.n18}→${n}`); }
p(`- ⑪5 を外して 18 の数が変わる形の組（${inc.length}）：${inc.join('・')}`);
// 増えた升の内訳（mJ1）
const cellsUp = s => { const o = []; for (const X of ['T', 'A', 'B']) for (const r of ['top', 'pos']) for (const m of L.MODES) { const a = cell(s, X, r, m), b = cell(s, X, r, m, { no5: true }); if (a !== '○' && b === '○') o.push(`${X}${r === 'top' ? '上位' : '黒字'}${m}`); } return o; };
p(`- mJ1 で ⑪5 を外して ○ になる升：${cellsUp('mJ1').join('・')}`);
p(`- P4b で ⑪5 を外して ○ になる升：${cellsUp('P4b').join('・')}`);
p('');

// 6章 P3 の工場のままの町、mJ1 で P3 の線の外の町
const md = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'P3a_s45_so6.txt'), 'utf8').split('\n').find(l => l.startsWith('SUMMARY6 '));
const mDet = JSON.parse(md.slice(9)).mDetail.map(m => ({ town: m.town, R: m.R }));
const restA = mDet.filter(m => m.R < 4988).map(m => m.town), restB = mDet.filter(m => m.R < 6195).map(m => m.town);
p('## 6章 P3：工場のままの町の上位30%、mJ1 で P3 の線の外の町');
p(`- P3a の工場のまま（夜間人口 4,988 未満）：${restA.join('・')}（${restA.length}）`);
p(`- P3b の工場のまま（6,195 未満）：${restB.join('・')}（${restB.length}）`);
for (const s of ['P3a', 'F_P3a', 'T_P3a', 'F_T_P3a', 'P3b', 'F_P3b', 'T_P3b', 'F_T_P3b']) {
  const c = cols(s);
  p(`- ${s}：restTop>0 の列 T ${c.filter(r => r.rd.T.p3.restTop > 0).length}/20・A ${c.filter(r => r.rd.A.p3.restTop > 0).length}/20・B ${c.filter(r => r.rd.B && r.rd.B.p3 && r.rd.B.p3.restTop > 0).length}/20（B の restTop 中央 ${c[0].rd.B && c[0].rd.B.p3 ? median(c.map(r => r.rd.B.p3.restTop)) : '—'}）｜住工混在の上位30% 中央 T ${median(c.map(r => r.rd.T.p3.top))}・A ${median(c.map(r => r.rd.A.p3.top))}`);
}
for (const s of ['mJ1', 'T_mJ1', 'F_mJ1', 'F_T_mJ1']) for (const X of ['T', 'A']) {
  const nc = nameCols(s, X);
  const out = restA.filter(t => nc[t]).map(t => `${t} ${nc[t]}`);
  p(`- ${s} ${X}：P3a の線の外で上位30% に入った名（列の数）：${out.join('・') || 'なし'}`);
}
p('');

// 7章 名：いつも勝つ名、1列以上の名、打ち手で救える町
p('## 7章 勝つ名（T・A、20列のうち入った列の数）');
p('- いつも＝T で20列とも入る名。救える＝A で10列以上・T で5列以下の名。');
p('| 形の組 | T で1列以上の名の数 | A で1列以上 | いつも（T 20/20） | 救える |');
p('|---|---|---|---|---|');
for (const s of ['KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'F_P4b', 'P3a', 'T_P3a', 'P3b', 'T_P3b', 'P4b', 'T_P4b', 'm2r', 'T_m2r', 'm1r', 'T_m1r', 'V_A_m8_mid', 'T_V_A_m8_mid', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'T_V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'T_V_C4_cD_k075', 'V_C4_floor_m8k075', 'T_V_C4_floor_m8k075']) {
  const t = nameCols(s, 'T'), a = nameCols(s, 'A');
  const always = Object.entries(t).filter(([, v]) => v === 20).map(([k]) => k);
  const names = new Set([...Object.keys(t), ...Object.keys(a)]);
  const rescue = [...names].filter(n => (a[n] || 0) >= 10 && (t[n] || 0) <= 5);
  p(`| ${s} | ${Object.keys(t).length} | ${Object.keys(a).length} | ${always.length}（${always.join('・')}） | ${rescue.length}（${rescue.join('・')}） |`);
}
p('');

// 8章 湾岸
p('## 8章 湾岸：利益の中央（万円、T）と上位30% の数、KO2 との差（20列）');
for (const s of ['mJ1', 'T_mJ1', 'P3a', 'P4b', 'm2r']) {
  const c = cols(s), k = cols(L.ko2of(s));
  p(`- ${s}：湾岸の利益の中央 ${rng(c.map(r => r.rd.T.wMed))}・${L.ko2of(s)} は ${rng(k.map(r => r.rd.T.wMed))}・差 ${rng(c.map((r, i) => r.rd.T.wMed - k[i].rd.T.wMed))}｜湾岸の上位30% の差 ${rng(c.map((r, i) => r.rd.T.wTop - k[i].rd.T.wTop))}｜M の利益の中央 ${rng(c.map(r => r.rd.T.mMed))}（${L.ko2of(s)} ${rng(k.map(r => r.rd.T.mMed))}）`);
}
p('');

// 9章 黒字の M の数（KO2）と束
p('## 9章 KO2 の黒字・束');
for (const s of ['KO2', 'T_KO2']) {
  const c = cols(s);
  p(`- ${s}：T 黒字の M（mPos）中央 ${rng(c.map(r => r.rd.T.mPos))}・7.9 の5列 ${c.filter(r => r.tier === '79').map(r => r.rd.T.mPos).join('・')}｜升 T上位 ${L.MODES.map(m => cell(s, 'T', 'top', m)).join('/')}・T黒字 ${L.MODES.map(m => cell(s, 'T', 'pos', m)).join('/')}・A上位 ${L.MODES.map(m => cell(s, 'A', 'top', m)).join('/')}・A黒字 ${L.MODES.map(m => cell(s, 'A', 'pos', m)).join('/')}・B上位 ${L.MODES.map(m => cell(s, 'B', 'top', m)).join('/')}`);
}
p('');

// 10章 版0.6 の13組の直した地図
p('## 10章 版0.6 の13組：12（T・A）の数（元較正・元固定・直較正・直固定）');
for (const b of ['V_A_m8_mid', 'V_C1_m8_k08125', 'V_C2_m8c_k0875', 'V_C3_m4r05_m7e05', 'V_C3_m4r07_m8k05', 'V_C3_m4r09_m8k075', 'V_C3_m7e05_m8k05', 'V_C3_m7e0_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075', 'V_X_m4hi_m7hi', 'V_X_m4hi_m8lo', 'V_X_m8_k0875', 'V_C1_m8_k06875', 'V_C2_m8c_k075', 'V_C3_m7e1_m8k075']) {
  p(`- ${b}：12 ${tbl[b].n12.map(fmt).join('・')}／18 ${tbl[b].n18.map(fmt).join('・')}`);
}
p('');

// 11章 F の要不要（部分形）
p('## 11章 mJ の部分形：T上位・T黒字・A上位・A黒字（書き手のまま、元較正）と M の上位30% の中央（T・A）');
for (const s of ['mJ1', 'mJo_F', 'mJx_F', 'mJo_X', 'mJx_X', 'mJx_P']) {
  const c = cols(s);
  p(`- ${s}：${['T', 'A'].flatMap(X => ['top', 'pos'].map(r => cell(s, X, r, 'w'))).join('｜')}｜M 上位30% 中央 T ${median(c.map(r => r.rd.T.mTop))}・A ${median(c.map(r => r.rd.A.mTop))}｜18：${tbl[s].n18.map(fmt).join('・')}`);
}
