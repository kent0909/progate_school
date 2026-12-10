// chk71r.js — 版0.7.1 の論証の検査役の台本。設計書の結論が出力から言えるかを確かめる数を出す。
// 当てはめは直し役の lib71.js を読む（設計書の表と升1,005・前の論証の検査役の chk7r と升174で違い0。
// この検査役が tablecmp71.js・cmpr71.js を回し直して同じ一致を確かめた）。out71 は after71.js と同じ読み方で足す。
// 設計書の本文の行（問いの下書き）は DESIGN-STATIONMAP-KOJO.md から直接読む。
// 使い方：node chk71r.js > chk71r.md   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const V = path.join(__dirname, '..', 'stationmap-kojo-v071');
const L = require(path.join(V, 'lib71.js'));
// out71 を足す（after71.js と同じ抜き出し）
const OUT = path.join(V, 'out71');
for (const f of fs.readdirSync(OUT).filter(f => /_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/.test(f))) {
  const m = f.match(/^(.*)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/);
  const lines = fs.readFileSync(path.join(OUT, f), 'utf8').split('\n');
  const get = tag => { const l = lines.find(x => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  const s = get('SUMMARY'), s5 = get('SUMMARY5'), s7 = get('SUMMARY7');
  if (!s7) continue;
  const rd = {};
  for (const k of ['T', 'H', 'A', 'B']) { const r = s7.read[k]; if (!r) continue;
    rd[k] = { kTop: r.kTop, mTop: r.mTop, kPos: r.kPos, mPos: r.mPos, mNames: r.mNames, H2: r.H2raw, c13min: Math.min(...r.c13), lift: r.lift, ok5: r.ok5, c11: r.c11 }; }
  L.db[`${m[1]}|${m[2]}|${+m[3]}`] = { set: m[1], tier: m[2], seed: +m[3], mN: s5.mN, passB: s.kojo.passB, rd, hitM: s5.hitM };
}
const out = []; const p = x => out.push(x);
const rng = a => `${L.median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
const pc = (s, X, r) => (L.has(s) ? L.passCount(s, X, r) : null);
const f = v => (v == null ? '—' : String(v));
const allSets = [...new Set(Object.values(L.db).map(r => r.set))];

p('# chk71r（版0.7.1 の論証の検査役の台本 chk71r.js の出力）');
p(`- 読んだ組（形を含む）${allSets.length}`);
p('');

// 1章 B を外したことの向き：18→12 でどの組の数が変わるか、T ○ と B ○ の両立
p('## 1章 B を外したことの向き');
const forms = allSets.filter(s => !/^(F_)?(T_)?K0$/.test(s) && L.TIERS.every(t => L.SEEDS.every(sd => L.row(s, t, sd))));
let both = 0, tpos = 0, bpos = 0; const chg = [];
for (const s of forms) { const nT = pc(s, ['T']), nB = pc(s, ['B']), nA = pc(s, ['A']);
  if (nT > 0) tpos++; if (nB > 0) bpos++; if (nT > 0 && nB > 0) both++;
  if (nB > 0) chg.push(`${s}（T ${nT}・A ${nA}・B ${nB}）`); }
p(`- 20列そろった組（K0 を除く）${forms.length}・T で1つ以上 ○ ${tpos}・B で1つ以上 ○ ${bpos}・両方 ${both}`);
p(`- B で1つ以上 ○ の組（18 と 12 で数が変わる組）：${chg.join('・')}`);
const t12 = forms.filter(s => pc(s, ['T', 'A']) === 12);
p(`- 12/12 の組：${t12.join('・')}（${t12.length}）`);
p('');

// 2章 B 列の中身：束を M にだけ足すと、T で強い候補はどの線で落ちるか（問いの I と組み合わせたとき）
p('## 2章 並べ方 B（束を M にだけ）での M の上位30%・線ごとの × の列（直較正＝T_ の形。20列）');
p('| 組 | B の M 上位30% | H1m × | H2m × | ⑪k × | ⑪m × | B 上位/黒字 ○（⑬ 3通り） |');
p('|---|---|---|---|---|---|---|');
for (const s of ['T_KO2', 'T_K0', 'T_mJ1', 'T_P3a', 'T_P4b', 'T_m2r', 'T_m1r', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'T_V_C4_cD_k075', 'T_mJx_P', 'KO2', 'm2r', 'm1r', 'V_A_m8_mid']) {
  if (!L.has(s)) { p(`| ${s} | — |`); continue; }
  const c = L.cols(s); const fs4 = c.map(r => L.four(r, 'B', 'top'));
  p(`| ${s} | ${rng(c.map(r => r.rd.B.mTop))} | ${fs4.filter(x => !x.h1).length} | ${fs4.filter(x => !x.h2).length} | ${fs4.filter(x => !x.k).length} | ${fs4.filter(x => !x.m).length} | ${pc(s, ['B'])}/6 |`);
}
p('');

// 3章 6-3（地図）を外したときの入れかわり：元較正・元固定の T と A
p('## 3章 勧めを1つずつ外した升（T /6・A /6）を4つの形で');
p('| 組 | 元較正 T | 元較正 A | 元固定 T | 元固定 A | 直較正 T | 直較正 A | 直固定 T | 直固定 A |');
p('|---|---|---|---|---|---|---|---|---|');
const G = ['mJ1', 'P3a', 'P3b', 'P4b', 'm2r', 'm1r', 'mJx_P', 'mJx_R', 'V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'];
const fm = b => [b, 'F_' + b, 'T_' + b, 'F_T_' + b];
const tab3 = {};
for (const b of G) { const r = fm(b).flatMap(s => [pc(s, ['T']), pc(s, ['A'])]); tab3[b] = r; p(`| ${b} | ${r.map(f).join(' | ')} |`); }
const fam = { mJ: ['mJ1', 'P3a', 'P3b', 'P4b', 'm2r'], m8: ['V_A_m8_mid', 'V_C2_m8c_k075', 'V_C3_m4r07_m8k05', 'V_C4_cD_k075', 'V_C4_floor_m8k075'] };
for (const [k, idx] of [['元較正A', 1], ['元固定A', 3], ['直較正A', 5], ['直固定A', 7], ['元較正T', 0], ['直較正T', 4]]) {
  p(`- ${k}：mJ 系（mJ1・P3a・P3b・P4b・m2r）で 6/6 の組 ${fam.mJ.filter(b => tab3[b][idx] === 6).length}/5・m8 の5組で 6/6 ${fam.m8.filter(b => tab3[b][idx] === 6).length}/5`);
}
p('');

// 4章 m8 を含む組の全部で、勧めの設定（直較正・A）の数。5組は選ばれた組か
p('## 4章 m8 を含む組の全部（V_C4_cD_k075 を含む）の勧め全部（直較正・A /6）と直較正 T /6');
const m8b = [...new Set(allSets.map(s => s.replace(/^F_/, '').replace(/^T_/, '')))].filter(b => /m8/.test(b) || b === 'V_C4_cD_k075').sort();
const hist = {};
for (const b of m8b) { const a = pc('T_' + b, ['A']), t = pc('T_' + b, ['T']); hist[a] = (hist[a] || 0) + 1; p(`- ${b}：A ${f(a)}・T ${f(t)}`); }
p(`- m8 を含む組 ${m8b.length}。勧め全部の数の分かれ：${Object.entries(hist).map(([k, v]) => `${k}→${v}組`).join('・')}`);
const mjb = ['mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'mJo_F', 'mJo_P', 'mJo_X', 'mJo_R', 'mJo_C', 'mJx_F', 'mJx_P', 'mJx_X', 'mJx_R', 'mJx_C'];
const hj = {};
for (const b of mjb) { const a = pc('T_' + b, ['A']); hj[a] = (hj[a] || 0) + 1; }
p(`- mJ の系統（mJ1・P3・P4・部分形10）${mjb.length}組の勧め全部の分かれ：${Object.entries(hj).map(([k, v]) => `${k}→${v}組`).join('・')}`);
p('');

// 5章 m1r（昼の外食だけ）：問いの C の「上から3割に入るほどは効かない」
p('## 5章 m1r（働く人の昼の外食だけ）');
for (const s of ['m1r', 'T_m1r', 'F_m1r', 'F_T_m1r']) { if (!L.has(s)) continue; const c = L.cols(s);
  const ok = c.filter(r => L.four(r, 'T', 'top').m).length;
  p(`- ${s}：T の M 上位30% ${rng(c.map(r => r.rd.T.mTop))}・⑪m（≧2）○ の列 ${ok}/20・A の M ${rng(c.map(r => r.rd.A.mTop))}・12 ${pc(s, ['T', 'A'])}（T ${pc(s, ['T'])}・A ${pc(s, ['A'])}）`); }
p('');

// 6章 いつも勝つ名・救える名（直較正）：m8 の5組と T_mJx_P
p('## 6章 いつも勝つ名（T で20列）・救える名（A ≧10 列かつ T ≦5 列）');
for (const s of ['T_mJ1', 'T_P3a', 'T_P4b', 'T_m2r', 'T_m1r', 'T_mJx_P', 'T_V_A_m8_mid', 'T_V_C2_m8c_k075', 'T_V_C3_m4r07_m8k05', 'T_V_C4_cD_k075', 'T_V_C4_floor_m8k075']) {
  if (!L.has(s)) continue; const t = L.nameCols(s, 'T'), a = L.nameCols(s, 'A');
  const always = Object.entries(t).filter(([, v]) => v === 20).map(([n]) => n);
  const names = new Set([...Object.keys(t), ...Object.keys(a)]);
  const res = [...names].filter(n => (a[n] || 0) >= 10 && (t[n] || 0) <= 5);
  p(`- ${s}：いつも ${always.length}（${always.join('・')}）・救える ${res.length}（${res.join('・')}）`);
}
p('');

// 7章 問いの下書き（0v71.7）の道ごとの良い面・悪い面の文の数
p('## 7章 問いの下書きの道ごとの文の数（「。」で区切った数。設計書の行を直接読む）');
const D = fs.readFileSync(path.join(__dirname, '..', '..', 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const st = D.findIndex(l => l.startsWith('> | 道 |'));
const cnt = x => x.split('。').map(y => y.trim()).filter(Boolean).length;
p('| 行 | 道 | 良い面 | 悪い面・まだ分からないこと | 「仕組みではない」の語 | 過去の決定（11/17・11/25・12/4）に触れるか |');
p('|---|---|---|---|---|---|');
for (let i = st + 2; i < D.length && D[i].startsWith('> | '); i++) {
  const c = D[i].split('|').map(x => x.trim());
  const row = D[i];
  p(`| ${i + 1} | ${c[1].slice(0, 2)} | ${cnt(c[4])} | ${cnt(c[5])} | ${/仕組みではない|仕組みは足さない/.test(row) ? 'あり' : 'なし'} | ${(row.match(/11\/17|11\/25|12\/4/g) || []).join('・') || 'なし'} |`);
}
p('');
// 8章 m8 の式が「住宅地に寄せる」形か（PLAN.md の定義の行）
p('## 8章 m8 の定義（PLAN.md）');
const PL = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'PLAN.md'), 'utf8').split('\n');
PL.forEach((l, i) => { if (/^\| m8 \|/.test(l)) p(`- PLAN.md:${i + 1}：${l.slice(0, 160)}…`); });
console.log(out.join('\n'));
// 9章 頭の結論と 6-15 の抜き取りの回し直し
const o2 = [];
const q = x => o2.push(x);
q('');
q('## 9章 抜き取りの確かめ（頭の結論2・6-15・6-7）');
for (const s of ['KO2', 'T_KO2']) q(`- ${s}：` + ['T', 'A'].map(X => ['top', 'pos'].map(r => `${X}${r === 'top' ? '上位' : '黒字'} ` + L.MODES.map(m => L.cell(s, X, r, m)).join('/')).join('・')).join('・'));
for (const s of ['T_mJ1', 'T_P4b', 'T_m2r']) {
  const n0 = L.passCount(s, ['A']), n1 = L.passCount(s, ['A'], ['top', 'pos'], L.MODES, { h1max: 99 }), n2 = L.passCount(s, ['A'], ['top', 'pos'], L.MODES, { h1max: 99, h2off: true });
  q(`- ${s} の A /6：そのまま ${n0}・H1m を外す ${n1}・H1m と H2m を外す ${n2}`);
}
console.log(o2.join('\n'));
