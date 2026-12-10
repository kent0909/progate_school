// facts72.js — 版0.7.2 の直し役の数え。検査書2本（v071-judge・v071-reasoning）の指摘を、自分の当てはめで数え直す。
// 当てはめは lib72.js（lib71.js＋out71 の420本。alt2 は判定役の J7 の読み）。出力の数は全部ここから。
// 使い方：node facts72.js > facts72.md   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib72.js');
const { pc2, cell2, full, rng, names, cols, median, row } = L;
const out = [];
const p = s => out.push(s);
const f = v => (v == null ? '—' : String(v));
const sets = L.allSets().filter(full);
const FORMS = b => [['元較正', b], ['元固定', 'F_' + b], ['直較正', 'T_' + b], ['直固定', 'F_T_' + b]];
const J = { h1max: 99 };            // 道 J：勝ちすぎの線 H1m を外す
const J2 = { h1max: 99, h2off: true }; // 勝ちすぎと暗記の線を両方外す

p('# facts72（版0.7.2 の直し役の台本 facts72.js の出力）');
p(`- out71 から足した出力 ${L.read71}本・20列そろった組（形を含む）${sets.length}`);
p('');

// 0章 lib72 の写し（alt2 なし）が lib71 と同じか
p('## 0章 lib72.js の当てはめの写し（alt2 なし）と lib71.js の突き合わせ');
{
  let n = 0, d = 0;
  for (const s of sets) for (const X of ['T', 'A', 'B']) for (const r of ['top', 'pos']) for (const m of L.MODES) {
    n++; if (L.cell(s, X, r, m) !== cell2(s, X, r, m)) d++;
  }
  p(`- 升 ${n}・違い ${d}`);
}
p('');

// 1章 組み合わせ（道 I＝並べ方 B の列、道 J＝H1m を外す、道 F＝黒字の読みだけ）
p('## 1章 道の組み合わせ（○ の升の数。T・A・I は並べ方。I＝束を M の店にだけ足した並べ方 B）');
p('- 列の読み：「そのまま」＝上位と黒字×⑬ 3通りの6升。「J」＝勝ちすぎの線 H1m を外す。「J＋暗記」＝H1m と暗記の線 H2m を外す。「F」＝黒字の読みだけ（3升）。');
p('| 道 | 組 | 形 | そのまま T/A/I（/6） | J T/A/I（/6） | J＋暗記 T/A/I（/6） | F T/A/I（/3） | F＋J T/A/I（/3） | I の M 上位30% | I で H1m × の列 |');
p('|---|---|---|---|---|---|---|---|---|---|');
const ROADS = [['なし', 'KO2'], ['B', 'mJ1'], ['B', 'mJx_P'], ['B', 'mJx_R'], ['B', 'mJx_C'], ['C', 'm1r'], ['C', 'm2r'], ['C', 'm1m2r'],
  ['D', 'P4b'], ['D', 'P4a'], ['D（λ だけ）', 'L4b'], ['E', 'P3a'], ['E', 'P3b'], ['H', 'V_A_m8_mid'], ['H', 'V_C2_m8c_k075'], ['H', 'V_C3_m4r07_m8k05'],
  ['H', 'V_C4_cD_k075'], ['H', 'V_C4_floor_m8k075'], ['C＋H', 'V_B_m1m8_mid'], ['C＋H', 'V_B_m2m8_mid']];
const tri = (s, rd, opt) => ['T', 'A', 'B'].map(X => f(pc2(s, [X], rd, L.MODES, opt))).join('/');
for (const [rd0, b] of ROADS) for (const [fm, s] of [['元較正', b], ['直較正', b === 'L4b' ? 'T_L4b' : 'T_' + b]]) {
  if (!sets.includes(s)) { p(`| ${rd0} | ${s} | ${fm} | 回していない | — | — | — | — | — | — |`); continue; }
  const c = cols(s);
  p(`| ${rd0} | ${s} | ${fm} | ${tri(s, ['top', 'pos'])} | ${tri(s, ['top', 'pos'], J)} | ${tri(s, ['top', 'pos'], J2)} | ${tri(s, ['pos'])} | ${tri(s, ['pos'], J)} | ${rng(c.map(r => r.rd.B.mTop))} | ${c.filter(r => !L.four(r, 'B', 'top').h1).length}/20 |`);
}
p('');
// 全部の組で I（B の列）
{
  const iAny = sets.filter(s => !/(^|_)K0$/.test(s) && pc2(s, ['B']) > 0);
  const iJ = sets.filter(s => !/(^|_)K0$/.test(s) && pc2(s, ['B'], ['top', 'pos'], L.MODES, J) > 0);
  const iJ2 = sets.filter(s => !/(^|_)K0$/.test(s) && pc2(s, ['B'], ['top', 'pos'], L.MODES, J2) > 0);
  const iF = sets.filter(s => !/(^|_)K0$/.test(s) && pc2(s, ['B'], ['pos']) > 0);
  const tAny = sets.filter(s => !/(^|_)K0$/.test(s) && pc2(s, ['T']) > 0);
  p(`- 全部の組（K0 を除く ${sets.filter(s => !/(^|_)K0$/.test(s)).length}）で I に ○ が1つ以上：${iAny.length}（${iAny.join('・')}）`);
  p(`- I＋J（H1m を外す）で ○ が1つ以上：${iJ.length}（${iJ.join('・')}）`);
  p(`- I＋J＋暗記（H1m と H2m を外す）で ○ が1つ以上：${iJ2.length}（${iJ2.slice(0, 40).join('・')}${iJ2.length > 40 ? '…' : ''}）`);
  p(`- I＋F（黒字だけ）で ○ が1つ以上：${iF.length}（${iF.join('・')}）`);
  p(`- T で ○ が1つ以上の組 ${tAny.length} のうち、I＋J で ○ が1つ以上：${tAny.filter(s => iJ.includes(s)).length}・I＋J＋暗記で ○ が1つ以上：${tAny.filter(s => iJ2.includes(s)).length}`);
  const iJ2max = sets.filter(s => !/(^|_)K0$/.test(s)).map(s => [s, pc2(s, ['B'], ['top', 'pos'], L.MODES, J2)]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  for (const s of ['KO2', 'T_KO2', 'L4b', 'T_L4b']) { const c = cols(s), q = c.map(r => L.four(r, 'B', 'top')); p(`- I の線ごとの × の列（上位）：${s}：H1m ${q.filter(x => !x.h1).length}/20・H2m ${q.filter(x => !x.h2).length}/20・⑪k ${q.filter(x => !x.k).length}/20・⑪m ${q.filter(x => !x.m).length}/20`); }
  p(`- I＋J＋暗記の升の多い組：${iJ2max.map(([s, n]) => `${s} ${n}`).join('・')}`);
}
p('');

// 2章 m8 を含む組の全部（道 H）
p('## 2章 m8 を含む組の全部（道 H。名に m8 を含む組と V_C4_cD_k075。4つの形の T/6・A/6・12）');
const m8b = [...new Set(sets.map(s => s.replace(/^F_/, '').replace(/^T_/, '')))].filter(b => /m8/.test(b) || b === 'V_C4_cD_k075').sort();
p('| 組 | 元較正 T/A | 元固定 T/A | 直較正 T/A | 直固定 T/A | 12（4つの形） | 直較正 いつも・救える | 元較正 いつも・救える |');
p('|---|---|---|---|---|---|---|---|');
const m8tab = {};
for (const b of m8b) {
  const r = FORMS(b).map(([, s]) => [pc2(s, ['T']), pc2(s, ['A'])]);
  m8tab[b] = r;
  const nm = s => (sets.includes(s) ? (x => `${x.always.length}・${x.rescue.length}`)(names(s)) : '—');
  p(`| ${b} | ${r.map(x => x.map(f).join('/')).join(' | ')} | ${r.map(x => (x[0] == null ? '—' : x[0] + x[1])).join('・')} | ${nm('T_' + b)} | ${nm(b)} |`);
}
{
  const hist = (idx, j) => { const h = {}; for (const b of m8b) { const v = m8tab[b][idx][j]; const k = v == null ? '回していない' : v; h[k] = (h[k] || 0) + 1; } return Object.entries(h).map(([k, v]) => `${k}→${v}`).join('・'); };
  p(`- 組の数 ${m8b.length}（うち P6 ${m8b.filter(b => /^P6/.test(b)).length}：元較正だけ回した）`);
  for (const [i, nm] of [[0, '元較正'], [1, '元固定'], [2, '直較正'], [3, '直固定']]) p(`- ${nm} A/6 の分かれ：${hist(i, 1)}｜T/6 の分かれ：${hist(i, 0)}`);
  const five = ['V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'];
  p(`- 直較正 A が 6/6 の組：${m8b.filter(b => m8tab[b][2][1] === 6).join('・')}（版0.6 の5組と同じか：${m8b.filter(b => m8tab[b][2][1] === 6).join() === five.slice().sort().join() ? 'はい' : 'いいえ'}）`);
  p(`- 4つの形の全部で A 6/6：${m8b.filter(b => m8tab[b].every(x => x[1] === 6)).join('・') || 'なし'}`);
  p(`- 4つの形の全部で T か A のどちらかが 6/6：${m8b.filter(b => m8tab[b].every(x => x[0] === 6 || x[1] === 6)).join('・') || 'なし'}`);
  p(`- 直較正 A が 0/6 の組：${m8b.filter(b => m8tab[b][2][1] === 0).length}（${m8b.filter(b => m8tab[b][2][1] === 0).join('・')}）`);
  const alw = m8b.filter(b => sets.includes('T_' + b)).map(b => [b, names('T_' + b).always]).filter(([, a]) => a.length);
  p(`- 直較正でいつも勝つ名のある組：${alw.map(([b, a]) => `${b}（${a.join('・')}）`).join('・') || 'なし'}`);
  const res = m8b.filter(b => sets.includes('T_' + b)).map(b => [b, names('T_' + b).rescue]).filter(([, a]) => a.length);
  p(`- 直較正で救える名のある組：${res.map(([b, a]) => `${b}（${a.join('・')}）`).join('・') || 'なし'}`);
}
p('');

// 3章 地図（6-3）と形（6-2）で入れかわりが残るか
p('## 3章 4つの形ごとの T/6・A/6（入れかわりは地図で残るか）');
const GRP = { mJ系: ['mJ1', 'P3a', 'P3b', 'P4b', 'm2r'], 部分形: ['mJx_P', 'mJx_R', 'mJx_C'], 仕組み: ['m1r'], m8の5組: ['V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'] };
p('| 組 | 元較正 T/A | 元固定 T/A | 直較正 T/A | 直固定 T/A |');
p('|---|---|---|---|---|');
const t3 = {};
for (const b of Object.values(GRP).flat()) { t3[b] = FORMS(b).map(([, s]) => [pc2(s, ['T']), pc2(s, ['A'])]); p(`| ${b} | ${t3[b].map(x => x.map(f).join('/')).join(' | ')} |`); }
for (const [i, nm] of [[0, '元較正'], [1, '元固定'], [2, '直較正'], [3, '直固定']]) {
  const c = (g, j) => GRP[g].filter(b => t3[b][i][j] === 6).length;
  p(`- ${nm}：T で 6/6 は mJ系 ${c('mJ系', 0)}/5・m8 の5組 ${c('m8の5組', 0)}/5｜A で 6/6 は mJ系 ${c('mJ系', 1)}/5・m8 の5組 ${c('m8の5組', 1)}/5｜部分形 T ${c('部分形', 0)}/3・A ${c('部分形', 1)}/3`);
}
p('');

// 4章 「新しい仕組み」の物差し：PLAN.md の式の行
p('## 4章 道ごとの式（PLAN.md の行。物差し：新しい項を足すか・ある値を別の属性へ寄せるか・ある値を置き直すか）');
{
  const PL = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'PLAN.md'), 'utf8').split('\n');
  const pick = [['m1', /^\| m1 \|/], ['m2', /^\| m2 \|/], ['m4', /^\| m4 \|/], ['m7', /^\| m7 \|/], ['m8', /^\| m8 \|/], ['c4-cD', /^\| c4-cD \|/], ['c4-floor', /^\| c4-floor \|/],
    ['mJ', /^- \*\*mJ（P1）\*\*/], ['P3', /^- \*\*P3（/], ['P4', /^- \*\*P4（/], ['P5', /^- \*\*P5（/], ['P6', /^- \*\*P6（/], ['m1r・m2r', /^- \*\*m1r・m2r・m1m2r\*\*/]];
  for (const [k, re] of pick) { const i = PL.findIndex(l => re.test(l)); p(`- ${k}：PLAN.md:${i + 1}：${i < 0 ? 'なし' : PL[i].slice(0, 150).replace(/\|/g, '｜')}`); }
}
p('');

// 5章 常連の値（出力の頭の行）
p('## 5章 常連の倍率 [retain, churn]（out7 の KO2 の出力の頭の行）');
{
  const O7 = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7');
  const fn = fs.readdirSync(O7).find(x => /^KO2_s79_so6\.txt$/.test(x));
  const l = fs.readFileSync(path.join(O7, fn), 'utf8').split('\n').find(x => x.includes('常連 {'));
  const m = l.match(/常連 (\{.*?\})\s*$/) || l.match(/常連 (\{[^}]*\})/);
  const o = JSON.parse(m[1]);
  p(`- ${fn}：住宅地 ${JSON.stringify(o.jutaku)}・工場 ${JSON.stringify(o.kojo)}・商店街 ${JSON.stringify(o.shoten)}`);
}
p('');

// 6章 判定役の J の数
p('## 6章 判定役の J1〜J8 の数');
{
  // J1・R2：18 と 12 で数が違う組（B に ○ がある組）
  const bAny = sets.filter(s => pc2(s, ['B']) > 0);
  p(`- J1：B に ○ がある組（18 と 12 が違う組）：${bAny.join('・')}（${bAny.length}）。out7 の候補（K0 を除く）では ${bAny.filter(s => !/(^|_)K0$/.test(s) && L.row(s, '79', 6).dir !== 'out71').join('・')}`);
  // J2：湾岸の差
  const nz = [];
  for (const s of sets.filter(s => !/K0$|KO2$/.test(s))) {
    const c = cols(s), k = cols(L.ko2of(s));
    if (['T', 'A'].some(X => c.some((r, i) => r.rd[X].wTop !== k[i].rd[X].wTop))) nz.push(s);
  }
  p(`- J2：湾岸の上位30% の KO2 との差が0でない列のある組：${nz.length}（うち P6 ${nz.filter(s => /P6/.test(s)).length}・out71 の組 ${nz.filter(s => L.row(s, '79', 6).dir === 'out71').length}）`);
  // J3：直較正・A で1つ以上 ○
  const a1 = sets.filter(s => /^T_/.test(s) && pc2(s, ['A']) > 0);
  p(`- J3：直較正・A（勧め全部）で1つ以上 ○ の組：${a1.length}（${a1.map(s => `${s} ${pc2(s, ['A'])}`).join('・')}）`);
  // J5：P_ref の比
  const ratios = [];
  for (const s of sets.filter(s => !/^F_/.test(s) && !/KO2$/.test(s))) { const c = cols(s), k = cols(L.ko2of(s)); for (let i = 0; i < 20; i++) ratios.push({ s, v: c[i].Pref / k[i].Pref, d: L.row(s, '79', 6).dir }); }
  const mm = a => { const lo = a.reduce((x, y) => (y.v < x.v ? y : x)), hi = a.reduce((x, y) => (y.v > x.v ? y : x)); return `${lo.v.toFixed(4)}（${lo.s}）〜${hi.v.toFixed(4)}（${hi.s}）`; };
  p(`- J5：P_ref の比（較正の形 ÷ 同じ地図・列の KO2）：out7 の候補（K0 を除く、P6 を含む）${mm(ratios.filter(x => x.d !== 'out71' && !/K0$/.test(x.s)))}・基準の K0・T_K0 ${mm(ratios.filter(x => /K0$/.test(x.s)))}・out71 ${mm(ratios.filter(x => x.d === 'out71'))}`);
  // J6：いつも勝つ名（m8 の組）
  for (const s of ['V_C3_m4r07_m8k05', 'T_V_C3_m4r07_m8k05']) p(`- J6：${s} のいつも勝つ名：${names(s).always.join('・') || 'なし'}`);
  // J7：余白2 の別の読み
  const t12 = sets.filter(s => pc2(s, ['T', 'A']) === 12), t12a = sets.filter(s => pc2(s, ['T', 'A'], ['top', 'pos'], L.MODES, { alt2: true }) === 12);
  p(`- J7：12/12 の組 そのまま ${t12.length}（${t12.join('・')}）｜余白2 を「K0 の○を問わない」で読む ${t12a.length}（${t12a.join('・')}）`);
  for (const s of ['T_mJx_P', 'T_mJx_R', 'T_V_A_m8_mid']) p(`  - ${s}：12 ${pc2(s, ['T', 'A'])}→${pc2(s, ['T', 'A'], ['top', 'pos'], L.MODES, { alt2: true })}・A/6 ${pc2(s, ['A'])}→${pc2(s, ['A'], ['top', 'pos'], L.MODES, { alt2: true })}`);
  // J8：T の M の上位30% の中央
  for (const s of ['T_P4a', 'T_V_C3_m4r07_m8k05', 'T_V_C4_floor_m8k075', 'T_V_C2_m8c_k075', 'T_V_C4_cD_k075']) { const c = cols(s); p(`- J8：${s}：T の M 上位30% ${rng(c.map(r => r.rd.T.mTop))}・A で9越え ${c.filter(r => r.rd.A.mTop > Math.floor(r.mN / 2)).length}/20・A で H2m × ${c.filter(r => !L.four(r, 'A', 'top').h2).length}/20`); }
}
p('');

// 7章 J4・K34：板橋区の表の比（丸めない中央）
p('## 7章 J4・K34：板橋区の表の比（製造業の割合 15〜30% の町 ÷ 5%未満の町、丸めない中央）');
{
  const D6 = path.join(__dirname, '..', 'stationmap-kojo-draft');
  const T = fs.readFileSync(path.join(D6, 'out6', 'data6', 'itabashi-h21.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
  const P = {};
  for (const l of fs.readFileSync(path.join(D6, 'out7', 'data7', 'itabashi-jinko-h210701.tsv'), 'utf8').split('\n')) { if (!l || l.startsWith('#') || l.startsWith('town')) continue; const [t, v] = l.split('\t'); P[t.normalize('NFKC')] = +v; }
  const A = [];
  for (const r of T.slice(1)) {
    if (/^総/.test(r[0])) continue;
    const v = r.slice(1).map(x => (x ? +x : 0));
    if (v[1] < 200) continue;
    A.push({ t: r[0], ms: v[3] / v[1], eat: v[4], per: 1000 * v[4] / v[1], sh: v[4] / v[0], pop: P[r[0].normalize('NFKC')] });
  }
  const hi = A.filter(x => x.ms >= 0.15 && x.ms < 0.3), lo = A.filter(x => x.ms < 0.05);
  p(`- 町丁目 ${A.length}・15〜30% ${hi.length}・5%未満 ${lo.length}`);
  for (const [k, lab] of [['eat', '実数'], ['per', '働く人1,000人あたり'], ['sh', '事業所に占める飲食店']]) { const a = median(hi.map(x => x[k])), b = median(lo.map(x => x[k])); p(`- ${lab}：${a.toFixed(5)} ÷ ${b.toFixed(5)} ＝ ${(a / b).toFixed(3)}`); }
  const hp = hi.filter(x => x.pop), lp = lo.filter(x => x.pop);
  const a = median(hp.map(x => 1000 * x.eat / x.pop)), b = median(lp.map(x => 1000 * x.eat / x.pop));
  p(`- 住む人1,000人あたり（人口の表と名が合った ${hp.length}・${lp.length}）：${a.toFixed(5)} ÷ ${b.toFixed(5)} ＝ ${(a / b).toFixed(3)}`);
}
p('');

// 8章 道ごとの面白さの数（いつも・救える）と T・A の M の上位30%（直較正と元較正）
p('## 8章 道ごとの代表の組：いつも勝つ名・救える名・M の上位30% の中央（T・A）');
for (const s of ['KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'mJx_P', 'T_mJx_P', 'T_mJx_R', 'T_mJx_C', 'm1r', 'T_m1r', 'm2r', 'T_m2r', 'P4b', 'T_P4b', 'L4b', 'T_L4b', 'P3a', 'T_P3a', 'P3b', 'T_P3b',
  'V_A_m8_mid', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'T_V_C3_m4r07_m8k05', 'T_V_C4_cD_k075', 'T_V_C4_floor_m8k075']) {
  if (!sets.includes(s)) { p(`- ${s}：回していない`); continue; }
  const n = names(s), c = cols(s);
  p(`- ${s}：いつも ${n.always.length}（${n.always.join('・')}）・救える ${n.rescue.length}（${n.rescue.join('・')}）・T ${rng(c.map(r => r.rd.T.mTop))}・A ${rng(c.map(r => r.rd.A.mTop))}・A で9越え ${c.filter(r => r.rd.A.mTop > Math.floor(r.mN / 2)).length}/20・12 ${pc2(s, ['T', 'A'])}（T ${pc2(s, ['T'])}・A ${pc2(s, ['A'])}）`);
}
p('');

// 9章 道 C の m1r（昼の外食だけ）：⑪m ○ の列
p('## 9章 道 C：m1r（働く人の昼の外食だけ）の M');
for (const s of ['m1r', 'T_m1r', 'F_m1r', 'F_T_m1r']) {
  const c = cols(s);
  p(`- ${s}：T の M 上位30% ${rng(c.map(r => r.rd.T.mTop))}・⑪m（≧2）○ の列 ${c.filter(r => L.four(r, 'T', 'top').m).length}/20・A の M ${rng(c.map(r => r.rd.A.mTop))}・12 ${pc2(s, ['T', 'A'])}（T ${pc2(s, ['T'])}・A ${pc2(s, ['A'])}）`);
}
console.log(out.join('\n'));
