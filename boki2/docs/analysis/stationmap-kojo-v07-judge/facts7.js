// 版0.7 の判定役の台本 4：設計書の頭の結論（0v7.0）と 0v7.6〜0v7.11 の数を、cache7.json から数える。
// 使い方：node facts7.js > facts7.md
const J = require('./judge7.js');
const { R, SP, SPL, SO, four, breaks, verdict, med, cols, KO2of, K0of } = J;
const P = (s) => console.log(s);
const rng = (a) => `${med(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
const AT = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const NM = { shogyo: '商業', shoten: '商店街', jutaku: '住宅地', office: '事務所', hanka: '繁華街' };
const G = Object.keys(R).filter((g) => g !== 'K0' && g !== 'T_K0');
const v = (g, o, k, f) => cols().map((c) => R[g][c].rd[o][f]);

P('<!-- 判定役の台本 facts7.js の出力 -->');
P('# facts7：結論と本文の数の数え直し');
P('');
P('## 1. 本数（0v7.4）');
P(`- 組 ${Object.keys(R).length}、列の数（全部の組×20列）${Object.values(R).reduce((a, x) => a + Object.keys(x).length, 0)}`);

P('');
P('## 2. KO2 の M（結論2・0v7.9）');
for (const g of ['KO2', 'T_KO2']) {
  for (const o of ['T', 'H', 'A', 'B']) P(`- ${g} ${o}：M の上位30% ${rng(v(g, o, 0, 'mTop'))}、黒字の M ${rng(v(g, o, 0, 'mPos'))}、⑪m（上位）○ ${cols().filter((c) => R[g][c].rd[o].mTop >= 2).length}/20、⑪m（黒字）○ ${cols().filter((c) => R[g][c].rd[o].mPos >= 2).length}/20`);
  P(`- ${g} Afix：M の上位30% ${rng(cols().map((c) => R[g][c].afix.mTop))}`);
  for (const s of SP) P(`  - ${g} ${SPL[s]}：T 黒字の M（5 seed）${SO.map((so) => R[g][`${s}_${so}`].rd.T.mPos).join('・')}`);
}

P('');
P('## 3. 湾岸の上位30% と KO2 との差（結論3）');
let nz = [];
for (const g of G) {
  const d = cols().map((c) => R[g][c].rd.T.wTop - R[KO2of(g)][c].rd.T.wTop);
  const dA = cols().map((c) => R[g][c].rd.A.wTop - R[KO2of(g)][c].rd.A.wTop);
  if (d.some((x) => x !== 0) || dA.some((x) => x !== 0)) nz.push(`${g}（T ${rng(d)}・A ${rng(dA)}）`);
}
P(`- 差が0でない列のある組：${nz.length}：${nz.join('、')}`);
P(`- KO2 の湾岸の上位30%：${rng(v('KO2', 'T', 0, 'wTop'))}、T_KO2：${rng(v('T_KO2', 'T', 0, 'wTop'))}`);
const allMedDiff = (g) => med(cols().map((c) => R[g][c].rd.T.wTop - R[KO2of(g)][c].rd.T.wTop));
P(`- 差の中央が0でない組：${G.filter((g) => allMedDiff(g) !== 0).join('・') || 'なし'}`);
for (const g of ['mJ1', 'T_mJ1']) {
  const dw = cols().map((c) => R[g][c].rd.T.wMed - R[KO2of(g)][c].rd.T.wMed);
  P(`- ${g}：湾岸の利益の中央の KO2 との差 ${rng(dw)}、M の利益の中央 ${rng(v(g, 'T', 0, 'mMed'))}（${KO2of(g)} は ${rng(v(KO2of(g), 'T', 0, 'mMed'))}）`);
}

P('');
P('## 4. 勝つ M の名（結論5・0v7.6）');
for (const g of ['mJ1', 'T_mJ1', 'F_mJ1', 'F_T_mJ1', 'V_A_m8_mid', 'V_C3_m4r07_m8k05', 'T_V_A_m8_mid', 'm2r', 'T_m2r']) {
  for (const o of ['T', 'A']) {
    const cnt = {}; for (const c of cols()) for (const n of R[g][c].rd[o].mNames) cnt[n] = (cnt[n] || 0) + 1;
    const e = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
    P(`- ${g} ${o}：${e.length}か所：${e.map(([n, k]) => `${n}${k}`).join('・')}`);
  }
}

P('');
P('## 5. 4本の○の数（T・上位）');
const f4 = (g, o, read) => { const z = { k: 0, m: 0, h1: 0, h2: 0 }; for (const c of cols()) { const f = four(R[g][c], o, read); for (const x of Object.keys(z)) if (f[x]) z[x]++; } return `⑪k ${z.k}・⑪m ${z.m}・H1m ${z.h1}・H2m ${z.h2}`; };
for (const g of ['mJ1', 'T_mJ1', 'F_mJ1', 'F_T_mJ1', 'mJo_F', 'mJo_P', 'mJo_X', 'mJx_F', 'mJx_X', 'm1m2r', 'T_m1m2r', 'mJo_R', 'mJo_C']) P(`- ${g}：T ${f4(g, 'T', 'top')}／A ${f4(g, 'A', 'top')}／B ${f4(g, 'B', 'top')}`);

P('');
P('## 6. M の上位30% の中央（0v7.7・0v7.8・0v7.9。T／H／A／Afix／B）');
for (const g of G.filter((x) => /^(T_)?(mJ|m1|m2|P3|P4|KO2|V_A_m8|V_C3_m4r07_m8k05)/.test(x))) {
  P(`- ${g}：${['T', 'H', 'A'].map((o) => med(v(g, o, 0, 'mTop'))).join('／')}／${med(cols().map((c) => R[g][c].afix.mTop))}／${med(v(g, 'B', 0, 'mTop'))}（A ${rng(v(g, 'A', 0, 'mTop'))}・B ${rng(v(g, 'B', 0, 'mTop'))}）`);
}

P('');
P('## 7. 押し出し（2つの定義）');
const push = (g, o, def) => cols().map((c) => AT.reduce((s, a) => { const d = R[g][c].rd[o].c11[a] - R[KO2of(g)][c].rd[o].c11[a]; return s + (def === 'neg' ? Math.min(0, d) : d); }, 0));
for (const g of ['mJ1', 'T_mJ1', 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', 'm1m2r', 'P3a', 'P4b']) {
  const per = AT.map((a) => `${NM[a]} ${med(cols().map((c) => R[g][c].rd.T.c11[a] - R[KO2of(g)][c].rd.T.c11[a]))}`);
  P(`- ${g}：T 差し引き ${rng(push(g, 'T', 'net'))}・減りだけ ${rng(push(g, 'T', 'neg'))}／A 差し引き ${rng(push(g, 'A', 'net'))}・減りだけ ${rng(push(g, 'A', 'neg'))}／属性ごとの中央（T）${per.join('・')}`);
}

P('');
P('## 8. 落ちた所の壊れの中身（結論8・0v7.6）');
for (const [g, o, read, mode] of [['mJ1', 'T', 'top', 'as'], ['mJ1', 'A', 'top', 'as'], ['mJ1', 'A', 'top', 'p13'], ['T_mJ1', 'A', 'top', 'as'], ['T_mJ1', 'A', 'pos', 'as'], ['mJo_F', 'T', 'top', 'as'], ['P4b', 'T', 'top', 'as'], ['F_P4b', 'B', 'top', 'as']]) {
  P(`- ${g} ${o} ${read} ${mode}：${verdict(g, o, read, mode).sym}`);
  for (const s of SP) {
    const rows = SO.map((so) => { const k = `${s}_${so}`; const f = four(R[g][k], o, read); const fl = Object.entries(f).filter(([, x]) => !x).map(([n]) => n); const b = breaks(g, k, o, mode); return `${so}:${fl.length ? '4本×' + fl.join('') : '4本○'}${b.length ? '／壊れ' + b.join('') : ''}`; });
    P(`  - ${SPL[s]}：${rows.join('　')}`);
  }
}

P('');
P('## 9. B（束）で ○ がある組（上位・黒字、⑬ 3通りのどれか）');
for (const g of G) {
  const s = []; for (const read of ['top', 'pos']) for (const m of J.MODES) { const x = verdict(g, 'B', read, m); if (x && x.pass) s.push(`${read}/${m}`); }
  if (s.length) P(`- ${g}：${s.join('・')}`);
}

P('');
P('## 10. P3 の住工混在の町と工場のまま（p3）');
for (const g of ['P3a', 'P3b', 'T_P3a', 'T_P3b']) {
  const x = R[g]['s214_6'].rd.T.p3; P(`- ${g} の p3 の形：${JSON.stringify(x).slice(0, 200)}`);
}
