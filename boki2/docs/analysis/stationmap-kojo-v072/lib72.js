// lib72.js — 版0.7.2 の直し役の当てはめ。
// 1. 当てはめは ../stationmap-kojo-v071/lib71.js をそのまま読む（out7 の 4,060本で設計書の表と升1,005・chk7r と升174 の違い0を確かめた当てはめ）。
// 2. out71 の420本を after71.js と同じ抜き出し方でメモリの db に足す（cache71.json は書きかえない）。
// 3. 判定役の J7 の読み（余白2 を「K0 の最小−組の最小≧2 なら壊れ。K0 で ⑬ が○かを問わない」）を opt.alt2 で足す。
//    alt2 を付けないときは lib71.js と同じ結果になる（facts72.js 0章で全部の組・升を突き合わせる）。
'use strict';
const fs = require('fs');
const path = require('path');
const V = path.join(__dirname, '..', 'stationmap-kojo-v071');
const L = require(path.join(V, 'lib71.js'));
const OUT = path.join(V, 'out71');
let read71 = 0;
for (const f of fs.readdirSync(OUT).filter(f => /_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/.test(f))) {
  const m = f.match(/^(.*)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/);
  const lines = fs.readFileSync(path.join(OUT, f), 'utf8').split('\n');
  const get = tag => { const l = lines.find(x => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  const s = get('SUMMARY'), s5 = get('SUMMARY5'), s7 = get('SUMMARY7');
  if (!s7) continue;
  const rd = {};
  for (const k of ['T', 'H', 'A', 'B']) {
    const r = s7.read[k];
    if (!r) continue;
    rd[k] = { kTop: r.kTop, mTop: r.mTop, kPos: r.kPos, mPos: r.mPos, mNames: r.mNames, H2: r.H2raw,
      c13min: Math.min(...r.c13), lift: r.lift, ok5: r.ok5, c11: r.c11, mMed: r.mMed, wMed: r.wMed, wTop: r.wTop, p3: r.p3 };
  }
  L.db[`${m[1]}|${m[2]}|${+m[3]}`] = { set: m[1], tier: m[2], seed: +m[3], mN: s5.mN, passB: s.kojo.passB, rd,
    afix: s7.afix ? { mTop: s7.afix.mTop } : null, perM: s5.perM, hitM: s5.hitM, Pref: s7.Pref, top30: s7.top30, grp: s7.grp, dir: 'out71' };
  read71++;
}
const { row, k0of, fourOk, TIERS, SEEDS, MODES, TNAME, has } = L;
const OTHER = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑫b'];
// lib71.js の brokeList に alt2 を足した写し（alt2 のないときは lib71.js と同じ）
function brokeList2(set, t, s, X, mode, opt = {}) {
  const r = row(set, t, s), b = row(k0of(set), t, s);
  const out = [];
  for (const c of OTHER) if (b.passB[c] && !r.passB[c]) out.push(c);
  if (!opt.no5 && b.rd[X].ok5 && !r.rd[X].ok5) out.push('⑪5');
  const k13 = b.rd[X].c13min >= 25, g13 = r.rd[X].c13min >= 25;
  if (mode === 'w' && k13 && !g13) out.push('⑬');
  if (mode === 'm2' && (opt.alt2 ? b.rd[X].c13min - r.rd[X].c13min >= 2 : k13 && !g13 && b.rd[X].c13min - r.rd[X].c13min >= 2)) out.push('⑬');
  if (mode === 'p') {
    const kl = b.rd[X].lift >= 0.5 && b.rd[X].lift <= 1.5, gl = r.rd[X].lift >= 0.5 && r.rd[X].lift <= 1.5;
    if (kl && !gl) out.push("⑬'");
  }
  return out;
}
function tierOk2(set, t, X, rdg, mode, opt = {}) {
  const r6 = row(set, t, 6);
  const a = fourOk(r6, X, rdg, opt) && brokeList2(set, t, 6, X, mode, opt).length === 0;
  const b = SEEDS.filter(s => fourOk(row(set, t, s), X, rdg, opt)).length >= 3;
  const c = brokeList2(set, t, 6, X, mode, opt).length === 0 && SEEDS.filter(s => brokeList2(set, t, s, X, mode, opt).length > 0).length <= 2;
  let d = true;
  if (t === '79') {
    const S = SEEDS.filter(s => row(k0of(set), '79', s).passB['⑫a']);
    if (S.length >= 3) d = S.filter(s => !row(set, '79', s).passB['⑫a']).length <= S.length / 2;
  }
  return a && b && c && d;
}
function cell2(set, X, rdg, mode, opt) {
  if (!has(set) || !row(set, '79', 6).rd[X]) return '—';
  const ok = TIERS.filter(t => tierOk2(set, t, X, rdg, mode, opt));
  if (ok.length === 4) return '○';
  if (ok.length === 0) return '×';
  return '△' + ok.map(t => TNAME[t]).join(',');
}
function pc2(set, Xs, rdgs = ['top', 'pos'], modes = MODES, opt) {
  if (!has(set) || !L.TIERS.every(t => L.SEEDS.every(s => row(set, t, s)))) return null;
  let n = 0;
  for (const X of Xs) for (const rdg of rdgs) for (const m of modes) if (cell2(set, X, rdg, m, opt) === '○') n++;
  return n;
}
const full = set => L.TIERS.every(t => L.SEEDS.every(s => row(set, t, s)));
const allSets = () => [...new Set(Object.values(L.db).map(r => r.set))];
const rng = a => `${L.median(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
// いつも勝つ名（T 20列）・救える名（A ≧10・T ≦5）
function names(set) {
  const t = L.nameCols(set, 'T'), a = L.nameCols(set, 'A');
  const always = Object.entries(t).filter(([, v]) => v === 20).map(([n]) => n);
  const all = new Set([...Object.keys(t), ...Object.keys(a)]);
  const rescue = [...all].filter(n => (a[n] || 0) >= 10 && (t[n] || 0) <= 5);
  return { always, rescue };
}
module.exports = Object.assign({}, L, { read71, brokeList2, tierOk2, cell2, pc2, full, allSets, rng, names });
