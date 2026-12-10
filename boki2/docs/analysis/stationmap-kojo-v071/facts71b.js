// facts71b.js — 判定役の軽い行（K3・K20・K24・K28・K32・K66 など）を自分で数える。
// 使い方：node parse71.js && node facts71b.js > facts71b.md
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib71.js');
const { db, has, cols, median, row } = L;
const p = s => console.log(s);
const rng = a => `${median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
p('# facts71b（版0.7.1 の直し役の台本 facts71b.js の出力）');

// 1章 湾岸の上位30% の差（T・A）が0でない列を持つ組（K3）
p('## 1章 湾岸の上位30% の KO2 との差：中央が0でない組と、0でない列のある組（T・A）');
const sets = [...new Set(Object.values(db).map(r => r.set))].filter(s => !/K0$|KO2$/.test(s));
const nz = [], medNz = [];
for (const s of sets) {
  const c = cols(s), k = cols(L.ko2of(s));
  for (const X of ['T', 'A']) {
    const d = c.map((r, i) => r.rd[X].wTop - k[i].rd[X].wTop);
    if (median(d) !== 0) medNz.push(`${s}${X}`);
    if (d.some(v => v !== 0)) { nz.push(s); break; }
  }
}
p(`- 差の中央が0でない（組×並べ方）：${medNz.length}`);
p(`- 0でない列のある組：${nz.length}（うち P6 ${nz.filter(s => /P6/.test(s)).length}）：${nz.join('・')}`);
p('');

// 2章 属性ごとの差（P6_mJ1_s030 の商業など。K20）
p('## 2章 属性ごとの上位30% の KO2 との差（T、20列の中央）');
for (const s of ['mJ1', 'P6_mJ1_s030', 'P6_KO2_s030']) {
  const c = cols(s), k = cols(L.ko2of(s));
  p(`- ${s}：` + L.NON_M5.map(a => `${a} ${median(c.map((r, i) => r.rd.T.c11[a] - k[i].rd.T.c11[a]))}`).join('・'));
}
p('');

// 3章 暗記 (i)：seed 6 で上位30% の世界がいちばん多い2か所を覚え、seed 18〜54 で当たり
// 同じ数で2か所が決まらないときは、当たりの最小と最大を両方出す（平均の利益の順は出力にないため）
p('## 3章 暗記 (i)（T の top30 から。段の比ごと、%。同じ数の決まらない所は最小〜最大）');
const cnt = ch => parseInt(ch, 36);
function memo(set, t, g) {
  const r6 = row(set, t, 6);
  const idx = [...r6.grp].map((c, i) => (c === g ? i : -1)).filter(i => i >= 0);
  const vals = idx.map(i => ({ i, v: cnt(r6.top30[i]) })).sort((a, b) => b.v - a.v);
  if (vals.length < 2) return null;
  const v2 = vals[1].v;
  const sure = vals.filter(x => x.v > v2), tie = vals.filter(x => x.v === v2);
  const need = 2 - sure.length;
  const combos = [];
  const pick = (start, acc) => { if (acc.length === need) { combos.push(acc); return; } for (let j = start; j < tie.length; j++) pick(j + 1, [...acc, tie[j]]); };
  pick(0, []);
  if (combos.length > 200) combos.length = 200;
  const hits = combos.map(cb => {
    const ch = [...sure, ...cb].map(x => x.i);
    const per = [18, 30, 42, 54].map(s => { const r = row(set, t, s); return ch.reduce((a, i) => a + cnt(r.top30[i]), 0) / 24; });
    return 100 * per.reduce((a, b) => a + b, 0) / 4;
  });
  return [Math.min(...hits), Math.max(...hits)];
}
const f1 = x => (x == null ? '—' : x[0].toFixed(0) === x[1].toFixed(0) ? x[0].toFixed(0) : `${x[0].toFixed(0)}〜${x[1].toFixed(0)}`);
const ATT = { w: '湾岸', o: '事務所', s: '商業', t: '商店街', j: '住宅地', h: '繁華街' };
for (const base of ['KO2', 'T_KO2']) {
  p(`- ${base} の基準（M 以外の6属性）：` + L.TIERS.map(t => `${L.TNAME[t]}：` + Object.keys(ATT).map(g => `${ATT[g]} ${f1(memo(base, t, g))}`).join('・')).join('｜'));
}
const mid = x => (x[0] + x[1]) / 2;
const diffRow = set => L.TIERS.map(t => { const m = memo(set, t, 'm'); if (!m) return '—'; const b = median(Object.keys(ATT).map(g => mid(memo(L.ko2of(set), t, g)))); return `${f1(m)}（差 ${(mid(m) - b).toFixed(0)}）`; }).join('・');
const V6 = sets.filter(s => /^V_/.test(s));
for (const s of ['KO2', 'mJ1', 'T_mJ1', 'm2r', 'P4b', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030']) p(`- ${s} の M（2.14・4.5・6.5・7.9）：${diffRow(s)}`);
// 差が正になる組（元較正の57行の対象：V_ と新しい組）
const posList = [];
let allNeg = 0, anyPos = 0;
const rows57 = ['KO2', 'mJ1', 'm1r', 'm2r', 'm1m2r', 'P3a', 'P3b', 'P4a', 'P4b', ...V6, 'P6_KO2_s010', 'P6_KO2_s020', 'P6_KO2_s030', 'P6_mJ1_s010', 'P6_mJ1_s020', 'P6_mJ1_s030', ...['C', 'F', 'P', 'R', 'X'].flatMap(x => ['mJo_' + x, 'mJx_' + x])];
for (const s of rows57) {
  const d = L.TIERS.map(t => { const m = memo(s, t, 'm'); const b = median(Object.keys(ATT).map(g => mid(memo(L.ko2of(s), t, g)))); return mid(m) - b; });
  const pos = d.map((v, i) => (v > 0 ? L.TNAME[L.TIERS[i]] : null)).filter(Boolean);
  if (pos.length) { anyPos++; posList.push(`${s}（${pos.join(',')}）`); } else allNeg++;
}
p(`- 表の57行で、4つとも負（0以下）：${allNeg}・正が1つ以上：${anyPos}：${posList.join('・')}`);
p('');

// 4章 hitM（無作為に M を1つ選んで上位30% に入る割合）
p('## 4章 hitM（SUMMARY5、%）');
for (const s of ['mJ1', 'T_mJ1']) { const c = cols(s); p(`- ${s}：全列 ${rng(c.map(r => r.hitM))}・seed 6 の4列 ${c.filter(r => r.seed === 6).map(r => r.hitM).join('・')}`); }
p('');

// 5章 P_ref の比（較正の形の組 ÷ 同じ地図・列の KO2）
p('## 5章 P_ref の比（較正の形の組 ÷ 同じ地図・列の KO2）');
const ratios = [];
for (const s of sets.filter(s => !/^F_/.test(s))) { const c = cols(s), k = cols(L.ko2of(s)); for (let i = 0; i < 20; i++) ratios.push({ s, v: c[i].Pref / k[i].Pref }); }
const vs = ratios.map(x => x.v);
p(`- 全部の較正の形の組：${Math.min(...vs).toFixed(4)}〜${Math.max(...vs).toFixed(4)}`);
for (const s of ['mJ1', 'T_mJ1', 'P4b', 'm2r', 'P3a']) { const v = ratios.filter(x => x.s === s).map(x => x.v); p(`- ${s}：${Math.min(...v).toFixed(4)}〜${Math.max(...v).toFixed(4)}`); }
p('');

// 6章 jobs7.txt に版0.6 の打ち手の4組の置き値の組があるか（K31）
const jobs = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'jobs7.txt'), 'utf8');
p('## 6章 jobs7.txt の中身（K31）');
p(`- 行に "C4_act" を含む：${(jobs.match(/C4_act/g) || []).length}`);
const single = {};
for (const l of jobs.split('\n').filter(x => x.trim())) {
  const name = l.split(' ')[0].replace(/_s\d+_so\d+$/, '').replace(/^(F_)?(T_)?/, '');
  const j = JSON.parse(l.slice(l.indexOf('{')));
  const mix = j.mix || (j.kojo && j.kojo.mix) || {};
  if (Object.keys(mix).length === 1) { const k = JSON.stringify(mix) + ' ' + name; single[k] = (single[k] || 0) + 1; }
}
p('- 仕組みが1つだけの組（置き値と名、本数）：');
for (const [k, v] of Object.entries(single).sort()) p(`  - ${k}：${v}本`);
p('- 版0.6 の打ち手の4組（C4_act）の置き値＝m4 r 0.7・m7 e 0.5・m8 k 0.5 の単独の組：' + ['{"m4":{"r":0.7}}', '{"m7":{"e":0.5}}', '{"m8":{"k":0.5}}'].map(k => `${k} ${Object.keys(single).filter(x => x.startsWith(k)).length}組`).join('・'));
p('');
// 7章 ⑪5 の余白の量（K55）：5属性それぞれの「上位30% の数 − 線 max(2, ⌈0.1×その属性の候補地の数⌉)」の最小。allk7.js 431行の ok5 と同じ線
p('## 7章 ⑪5 の余白の量の案（5属性の「上位30% の数−線」の最小。線＝max(2, ⌈0.1×属性の数⌉)）');
const r0 = row('KO2', '45', 6);
const nAt = { shogyo: 0, shoten: 0, jutaku: 0, office: 0, hanka: 0 };
const G = { s: 'shogyo', t: 'shoten', j: 'jutaku', o: 'office', h: 'hanka' };
for (const c of r0.grp) if (G[c]) nAt[G[c]]++;
const line = Object.fromEntries(Object.entries(nAt).map(([k, v]) => [k, Math.max(2, Math.ceil(0.1 * v))]));
p(`- 属性の数：${JSON.stringify(nAt)}・線：${JSON.stringify(line)}`);
const marg = (s, X) => cols(s).map(r => Math.min(...Object.keys(line).map(a => r.rd[X].c11[a] - line[a])));
for (const s of ['K0', 'KO2', 'mJ1', 'T_K0', 'T_mJ1', 'P4b', 'm2r']) {
  const m = marg(s, 'T'), a = marg(s, 'A');
  const okT = cols(s).filter(r => r.rd.T.ok5).length;
  p(`- ${s}：T ${rng(m)}（⑪5 ○ ${okT}/20、余白≧0 ${m.filter(v => v >= 0).length}/20）・A ${rng(a)}`);
}
p('');
// 8章 板橋の表（設計書 0v7.2.1 の表）の 15〜30% ÷ 5%未満の比（K34）。設計書の表の升から数える
p('## 8章 板橋の表の比（15〜30% の中央 ÷ 5%未満の中央。設計書 0v7.2.1 の表の升から）');
const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const hd = doc.findIndex(l => l.startsWith('  | 製造業の割合'));
const head = doc[hd].split('|').slice(1, -1).map(x => x.trim());
const rowOf = k => doc.slice(hd, hd + 7).find(l => l.trim().startsWith('| ' + k)).split('|').slice(1, -1).map(x => parseFloat(x));
const r15 = rowOf('15〜30%'), r5 = rowOf('5%未満');
for (let i = 2; i < head.length; i++) p(`- ${head[i]}：${r15[i]} ÷ ${r5[i]} ＝ ${(r15[i] / r5[i]).toFixed(3)}`);
p('');
// 9章 押し出しの「差し引き」の意味（K19・K29）。上位30% の枠は 294 で決まっているので、M でない5属性の差の和＝−（工場25 の差）になるはず
p('## 9章 差し引き＝−（工場25 の上位30% の KO2 との差）の確かめ（全部の組・列・並べ方 T・A）');
{
  let n = 0, bad = 0, tot = new Set();
  for (const set of sets) for (const r of cols(set)) for (const X of ['T', 'A']) {
    const k = row(L.ko2of(set), r.tier, r.seed);
    if (!k || !r.rd[X] || !k.rd[X]) continue;
    const s = Object.values(r.rd[X].c11).reduce((a, b) => a + b, 0); tot.add(s);
    let net = 0; for (const a of L.NON_M5) net += r.rd[X].c11[a] - k.rd[X].c11[a];
    const dk = r.rd[X].c11.kojo - k.rd[X].c11.kojo;
    n++; if (net !== -dk) bad++;
  }
  p(`- 升（組×列×並べ方）${n}・差し引き≠−工場25の差 ${bad}・上位30% の合計の値 ${[...tot].join('・')}`);
  p('- 工場25 の差＝M の差＋湾岸の差。湾岸の差は中央0（1章）なので、差し引きは「M が取った分」とほぼ同じ。減りだけ−差し引き＝M でない5属性どうしの入れかわり');
}
p('');
// 10章 資料集め kojo7 の検索の文に出る区の名（K37・K60）
p('## 10章 research/searches/kojo7.jsonl の検索の文に出る区の名（回数）');
{
  const lines = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'research', 'searches', 'kojo7.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const wards = ['千代田', '足立', '荒川', '江東', '江戸川', '台東', '品川', '大田', '北区', '墨田', '葛飾', '板橋'];
  const mW = ['千代田', '足立', '荒川', '江東', '江戸川', '台東', '品川', '大田', '北区'];
  p(`- 検索の行 ${lines.length}`);
  for (const w of wards) {
    const c = lines.filter(l => l.query.includes(w)).length;
    p(`- ${w}${mW.includes(w) ? '（M の区）' : ''}：${c}`);
  }
}
p('');
// 11章 Afix（全部の世界で1つに決めた打ち手）の M の上位30% の中央（W27）
p('## 11章 Afix の M の上位30%（20列の中央（最小〜最大））');
for (const s of ['T_mJ1', 'T_P3a', 'T_P3b', 'T_P4a', 'T_P4b', 'T_m2r', 'T_m1r', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'T_V_C3_m4r07_m8k05', 'T_V_C4_cD_k075', 'T_V_C4_floor_m8k075', 'mJ1', 'P4b', 'm2r']) {
  const c = cols(s); if (!c.length || !c[0].afix) { p(`- ${s}：—`); continue; }
  p(`- ${s}：Afix ${rng(c.map(r => r.afix.mTop))}・A ${rng(c.map(r => r.rd.A.mTop))}`);
}
p('');
// 12章 T_P3a の A（直した地図・較正）の 7.9 の列ごと（W26）
p('## 12章 T_P3a・T_mJ1 の A：段の比ごとの4本（上位）と壊れ（書き手のまま）');
for (const s of ['T_P3a', 'T_mJ1']) for (const t of L.TIERS) {
  const parts = L.SEEDS.map(sd => { const r = row(s, t, sd); const f = L.four(r, 'A', 'top'); const b = L.brokeList(s, t, sd, 'A', 'w'); return `${sd}:${f.k ? 'k' : '-'}${f.m ? 'm' : '-'}${f.h1 ? '1' : '-'}${f.h2 ? '2' : '-'}${b.length ? '/' + b.join('+') : ''}`; });
  p(`- ${s} ${L.TNAME[t]}：${parts.join(' ')}（k＝⑪k・m＝⑪m・1＝H1m・2＝H2m が ○、/ のあとは壊れ）`);
}
p('');
// 13章 ⑪5 の ○ と「余白≧0」が列ごとに同じか（全部の組・列・並べ方 T・A。K55 の定義を依頼書に書く前の確かめ）
p('## 13章 ⑪5 の ○ と 余白≧0 の列ごとの一致（全部の組×20列×T・A）');
{
  let n = 0, bad = 0;
  for (const set of Object.keys(db).map(k => k.split('|')[0]).filter((v, i, a) => a.indexOf(v) === i)) for (const r of cols(set)) for (const X of ['T', 'A']) {
    if (!r.rd[X]) continue;
    const m = Math.min(...Object.keys(line).map(a => r.rd[X].c11[a] - line[a]));
    n++; if ((m >= 0) !== !!r.rd[X].ok5) bad++;
  }
  p(`- 升 ${n}・食い違い ${bad}`);
}
p('');
// 14章 H1m の線を動かしたとき（感度。判定は 9 のまま。6-15 の材料）
p('## 14章 H1m の線（M の上位30% ≦ x）を 9・10・11 にしたときの A の升（直較正、⑬ 3通り「書き手のまま/余白2/⑬\'」、上位）');
for (const s of ['T_mJ1', 'T_P4a', 'T_P4b', 'T_P3a', 'T_m2r', 'T_V_A_m8_mid']) {
  p(`- ${s}：` + [9, 10, 11].map(h => `≦${h} ` + L.MODES.map(m => L.cell(s, 'A', 'top', m, { h1max: h })).join('/')).join('｜'));
}

// 15章 面白さの2つの数（救える名・いつも勝つ名）と、H1m の線が A の升をいくつ落とすか（0v71.9 の材料）
p('');
p('## 15章 救える名・いつも勝つ名と、H1m（≦9）が落とす A の升（A の6升＝上位・黒字×⑬ 3通り。「線なし」は H1m を外した数え。判定は線ありのまま）');
p('| 形の組 | 救える | いつも | A の○ 線あり/6 | A の○ 線なし/6 | 線で落ちる升 | A で M が9を越える列/20 |');
p('|---|---|---|---|---|---|---|');
for (const s of ['mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P4b', 'T_P4b', 'P4a', 'T_P4a', 'm2r', 'T_m2r', 'm1r', 'T_m1r', 'V_A_m8_mid', 'T_V_A_m8_mid', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'T_V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'T_V_C4_cD_k075', 'V_C4_floor_m8k075', 'T_V_C4_floor_m8k075']) {
  if (!L.has(s)) { p(`| ${s} | — | — | — | — | — | — |`); continue; }
  const t = L.nameCols(s, 'T'), a = L.nameCols(s, 'A');
  const always = Object.values(t).filter(v => v === 20).length;
  const names = new Set([...Object.keys(t), ...Object.keys(a)]);
  const rescue = [...names].filter(n => (a[n] || 0) >= 10 && (t[n] || 0) <= 5).length;
  const on = L.passCount(s, ['A']), off = L.passCount(s, ['A'], ['top', 'pos'], L.MODES, { h1max: 99 });
  const over = L.cols(s).filter(r => r.rd.A.mTop > Math.floor(r.mN / 2)).length;
  p(`| ${s} | ${rescue} | ${always} | ${on} | ${off} | ${off - on} | ${over} |`);
}

// 16章 直した地図の A で落ちる理由の分け（H1m＝勝ちすぎ・H2m＝暗記。どちらも面白さの理由で置いた線）。A の6升の ○ の数
p('');
p('## 16章 A の6升の ○ の数：線の外し方ごと（両方あり／H1m なし／H2m なし／両方なし。判定は両方ありのまま）');
for (const s of ['mJ1', 'T_mJ1', 'P4a', 'T_P4a', 'P4b', 'T_P4b', 'P3a', 'T_P3a', 'm2r', 'T_m2r', 'T_V_A_m8_mid', 'm1r', 'T_m1r', 'V_A_m8_mid', 'KO2', 'T_KO2']) {
  const n = o => L.passCount(s, ['A'], ['top', 'pos'], L.MODES, o);
  const c = L.cols(s);
  const h2f = c.filter(r => !L.four(r, 'A', 'top').h2).length;
  p(`- ${s}：${n({})}／${n({ h1max: 99 })}／${n({ h2off: true })}／${n({ h1max: 99, h2off: true })}｜A で H2m が × の列 ${h2f}/20`);
}

// 17章 黒字の読みの4本の中身（K54：工場25 の黒字の数 kPos と M の黒字の数 mPos。lib71.js four は rdg='pos' で kPos≧3・mPos≧2）
p('');
p('## 17章 黒字の読み：工場25 の黒字の数（kPos）と M の黒字の数（mPos）の20列の中央（最小〜最大）と、kPos≧3 の列（T）');
for (const s of ['KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'm2r', 'V_A_m8_mid']) {
  const c = L.cols(s);
  const r3 = a => { const m = L.median(a); return `${m}（${Math.min(...a)}〜${Math.max(...a)}）`; };
  p(`- ${s}：kPos ${r3(c.map(r => r.rd.T.kPos))}・kPos≧3 の列 ${c.filter(r => r.rd.T.kPos >= 3).length}/20｜mPos ${r3(c.map(r => r.rd.T.mPos))}`);
}
