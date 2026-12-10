// 版0.7 の判定役の台本 2：PLAN.md 13.1（12.1・11.5・7.3）の当てはめを、cache7.json から自分で数える。
// 書き手の table7.js・doctable7.js は読まない。決まりは PLAN の文から書いた（下の注）。
// 使い方：node parse7.js && node judge7.js > judge7.md
//
// 注（PLAN からの写し）
// - 4本：⑪k（工場25の上位30%≧3）・⑪m（M の上位30%≧2）・H1m（M の上位30%≦⌊mN/2⌋）・H2m（F・W の比が2つとも 0.85 未満。null は×）
// - 黒字の読み（13.1）：⑪k→kPos≧3、⑪m→mPos≧2。H1m・H2m は上位30% のまま
// - 並べ方 T・A・B：read[o] の値で4本・⑬・⑬'・⑪5 を数える。ほかの壊れ（③④⑤中央⑥⑦off⑧⑨⑫b）は T の passB
// - 壊れ：同じ段の比・同じ seed・同じ地図の K0（元：K0、直した：T_K0）で○、組で×
//   ⑬ は3通り：as＝そのまま／tol2＝組の最小≦K0 の最小−2 のときだけ／p13＝⑬ を数えず、lift が K0 で 0.5〜1.5・組で外れたとき
// - 段の比ごと：seed 6 で4本○かつ壊れ0、5 seed の過半（≧3）で4本○、壊れた seed ≦2
// - ⑫a（7.3）：7.9 の5 seed で K0 が○の集まり S。|S|≧3 で、組が S の過半で×なら「壊す」→ ○ にしない
// - ○＝4つの段の比の全部で満たし、⑫a を壊さない
const fs = require('fs');
const path = require('path');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache7.json'), 'utf8'));
const SP = ['s214', 's45', 's65', 's79'];
const SPL = { s214: '2', s45: '4.5', s65: '6.5', s79: '7.9' };
const SO = ['6', '18', '30', '42', '54'];
const BRK_T = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑫b'];
const isT = (g) => /^(F_)?T_/.test(g);
const K0of = (g) => (isT(g) ? 'T_K0' : 'K0');
const KO2of = (g) => (isT(g) ? 'T_KO2' : 'KO2');
const min = (a) => Math.min(...a);
const okLift = (x) => x != null && x >= 0.5 && x <= 1.5;

function four(r, o, read) {
  const x = r.rd[o];
  const half = Math.floor(r.mN / 2);
  const h2 = x.H2 && x.H2.F != null && x.H2.W != null && x.H2.F < 0.85 && x.H2.W < 0.85;
  return {
    k: read === 'pos' ? x.kPos >= 3 : x.kTop >= 3,
    m: read === 'pos' ? x.mPos >= 2 : x.mTop >= 2,
    h1: x.mTop <= half,
    h2,
  };
}
const all4 = (f) => f.k && f.m && f.h1 && f.h2;

function breaks(g, key, o, mode, opt = {}) {
  const r = R[g][key], b = R[K0of(g)][key];
  const L = [];
  for (const c of BRK_T) if (b.passB[c] === true && r.passB[c] === false) L.push(c);
  if (!opt.no5 && b.rd[o].ok5 === true && r.rd[o].ok5 === false) L.push('⑪5');
  const bm = min(b.rd[o].c13), rm = min(r.rd[o].c13);
  if (mode === 'as' && bm >= 25 && rm < 25) L.push('⑬');
  if (mode === 'tol2' && bm >= 25 && rm < 25 && rm <= bm - 2) L.push('⑬');
  if (mode === 'p13' && okLift(b.rd[o].lift) && !okLift(r.rd[o].lift)) L.push("⑬'");
  return L;
}

function verdict(g, o, read, mode, opt = {}) {
  if (!R[g] || !R[g]['s214_6'] || !R[g]['s214_6'].rd[o]) return null;
  const ok = [];
  for (const s of SP) {
    const k6 = `${s}_6`;
    const f6 = all4(four(R[g][k6], o, read));
    const b6 = breaks(g, k6, o, mode, opt).length === 0;
    const nOk = SO.filter((so) => all4(four(R[g][`${s}_${so}`], o, read))).length;
    const nBr = SO.filter((so) => breaks(g, `${s}_${so}`, o, mode, opt).length > 0).length;
    if (f6 && b6 && nOk >= 3 && nBr <= 2) ok.push(s);
  }
  const S = SO.filter((so) => R[K0of(g)][`s79_${so}`].passB['⑫a'] === true);
  let c12 = 'na';
  if (S.length >= 3) { const x = S.filter((so) => R[g][`s79_${so}`].passB['⑫a'] === false).length; c12 = x > S.length / 2 ? 'break' : 'ok'; }
  const pass = ok.length === 4 && c12 !== 'break';
  return { pass, ok, c12, sym: pass ? '○' : ok.length ? '△' + ok.map((s) => SPL[s]).join(',') : '×' };
}

const MODES = ['as', 'tol2', 'p13'];
function cell(g, o, read, opt) { return MODES.map((m) => { const v = verdict(g, o, read, m, opt); return v ? v.sym : '—'; }).join('/'); }
function n18(g, opt) {
  let n = 0, any = false;
  for (const o of ['T', 'A', 'B']) for (const read of ['top', 'pos']) for (const m of MODES) { const v = verdict(g, o, read, m, opt); if (v) { any = true; if (v.pass) n++; } }
  return any ? n : null;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const cols = (g) => SP.flatMap((s) => SO.map((so) => `${s}_${so}`));

module.exports = { R, SP, SPL, SO, four, all4, breaks, verdict, cell, n18, med, cols, K0of, KO2of, isT, MODES };

if (require.main === module) {
  const P = (s) => console.log(s);
  const groups = Object.keys(R).sort();
  P('<!-- 判定役の台本 judge7.js の出力。書き手の table7.js は読んでいない -->');
  P('# judge7：自分の当てはめで数えた「通る／18」と升');
  P('');
  P('升＝⑬ 3通り（書き手のまま/余白2/⑬\'）。T上位｜T黒字｜A上位｜A黒字｜B上位｜B黒字');
  P('');
  P('| 組 | T上位 | T黒字 | A上位 | A黒字 | B上位 | B黒字 | 通る/18 | ⑪5 を外すと/18 |');
  P('|---|---|---|---|---|---|---|---|---|');
  const rows = [];
  for (const g of groups) {
    if (g === 'K0' || g === 'T_K0') continue;
    const c = []; for (const o of ['T', 'A', 'B']) for (const read of ['top', 'pos']) c.push(cell(g, o, read));
    const n = n18(g), n5 = n18(g, { no5: true });
    rows.push([g, n]);
    P(`| ${g} | ${c.join(' | ')} | ${n} | ${n5} |`);
  }
  P('');
  const mx = Math.max(...rows.map((r) => r[1]));
  P(`通る/18 の最大：${mx}。最大の組：${rows.filter((r) => r[1] === mx).map((r) => r[0]).join('・')}`);
  P(`18/18 の組：${rows.filter((r) => r[1] === 18).length}`);
  P(`組の数：${rows.length}（K0・T_K0 を除く）`);
}
