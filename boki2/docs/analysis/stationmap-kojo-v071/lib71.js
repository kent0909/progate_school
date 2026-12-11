// lib71.js — 当てはめ（PLAN.md 12.1・13.1・7.3 の文から自分で書いた。書き手の table7.js は読み込まない）
'use strict';
const fs = require('fs');
const path = require('path');
const db = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache71.json'), 'utf8'));
const TIERS = ['214', '45', '65', '79'];
const TNAME = { '214': '2', '45': '4.5', '65': '6.5', '79': '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const MODES = ['w', 'm2', 'p']; // 書き手のまま・余白2・⑬'
const OTHER = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑫b'];
const NON_M5 = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];

const has = set => db[`${set}|79|6`] !== undefined;
const row = (set, t, s) => db[`${set}|${t}|${s}`];
// 形の名 → 壊れの相手（同じ地図の K0）と押し出しの相手（同じ地図の KO2）
const isT = set => /^(F_)?T_/.test(set);
const k0of = set => (isT(set) ? 'T_K0' : 'K0');
const ko2of = set => (isT(set) ? 'T_KO2' : 'KO2');

// 4本（⑪k・⑪m・H1m・H2m）。rdg＝'top'（上位）か 'pos'（黒字）
function four(r, X, rdg, opt = {}) {
  const x = r.rd[X];
  const k = rdg === 'top' ? x.kTop : x.kPos;
  const m = rdg === 'top' ? x.mTop : x.mPos;
  const h2 = x.H2 && x.H2.F != null && x.H2.W != null && x.H2.F < 0.85 && x.H2.W < 0.85;
  return { k: k >= 3, m: m >= 2, h1: x.mTop <= (opt.h1max != null ? opt.h1max : Math.floor(r.mN / 2)), h2: opt.h2off ? true : !!h2 };
}
const fourOk = (r, X, rdg, opt = {}) => { const f = four(r, X, rdg, opt); return f.k && f.m && f.h1 && f.h2; };

// 壊れ：同じ段の比・seed・地図・並べ方の K0 で○の検査が、組で×
function brokeList(set, t, s, X, mode, opt = {}) {
  const r = row(set, t, s), b = row(k0of(set), t, s);
  const out = [];
  for (const c of OTHER) if (b.passB[c] && !r.passB[c]) out.push(c);
  if (!opt.no5 && b.rd[X].ok5 && !r.rd[X].ok5) out.push('⑪5');
  const k13 = b.rd[X].c13min >= 25, g13 = r.rd[X].c13min >= 25;
  if (mode === 'w' && k13 && !g13) out.push('⑬');
  if (mode === 'm2' && k13 && !g13 && b.rd[X].c13min - r.rd[X].c13min >= 2) out.push('⑬');
  if (mode === 'p') {
    const kl = b.rd[X].lift >= 0.5 && b.rd[X].lift <= 1.5, gl = r.rd[X].lift >= 0.5 && r.rd[X].lift <= 1.5;
    if (kl && !gl) out.push("⑬'");
  }
  return out;
}

// 段の比ごとの当てはめ (a)〜(d)
function tierOk(set, t, X, rdg, mode, opt = {}) {
  const r6 = row(set, t, 6);
  const a = fourOk(r6, X, rdg, opt) && brokeList(set, t, 6, X, mode, opt).length === 0;
  const b = SEEDS.filter(s => fourOk(row(set, t, s), X, rdg, opt)).length >= 3;
  const c = brokeList(set, t, 6, X, mode, opt).length === 0 && SEEDS.filter(s => brokeList(set, t, s, X, mode, opt).length > 0).length <= 2;
  let d = true;
  if (t === '79') {
    const S = SEEDS.filter(s => row(k0of(set), '79', s).passB['⑫a']);
    if (S.length >= 3) d = S.filter(s => !row(set, '79', s).passB['⑫a']).length <= S.length / 2;
  }
  return a && b && c && d;
}
function cell(set, X, rdg, mode, opt) {
  if (!has(set) || !row(set, '79', 6).rd[X]) return '—';
  const ok = TIERS.filter(t => tierOk(set, t, X, rdg, mode, opt));
  if (ok.length === 4) return '○';
  if (ok.length === 0) return '×';
  return '△' + ok.map(t => TNAME[t]).join(',');
}
// 数え方の数（○ の数）。Xs＝並べ方の列、rdgs＝読み
function passCount(set, Xs, rdgs = ['top', 'pos'], modes = MODES, opt) {
  if (!has(set)) return null;
  let n = 0;
  for (const X of Xs) for (const rdg of rdgs) for (const m of modes) if (cell(set, X, rdg, m, opt) === '○') n++;
  return n;
}
const cols = set => { const o = []; for (const t of TIERS) for (const s of SEEDS) o.push(row(set, t, s)); return o; };
const median = a => { const b = [...a].sort((x, y) => x - y); const n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
// 押し出し：M でない5属性の上位30% の、同じ地図・列・並べ方の KO2 との差。2つの定義
function pushOut(set, X) {
  const dec = [], net = [];
  for (const t of TIERS) for (const s of SEEDS) {
    const r = row(set, t, s), k = row(ko2of(set), t, s);
    if (!r || !k || !r.rd[X] || !k.rd[X]) continue;
    let d1 = 0, d2 = 0;
    for (const a of NON_M5) { const d = r.rd[X].c11[a] - k.rd[X].c11[a]; d2 += d; if (d < 0) d1 += d; }
    dec.push(d1); net.push(d2);
  }
  return { dec: [median(dec), Math.min(...dec), Math.max(...dec)], net: [median(net), Math.min(...net), Math.max(...net)] };
}
// 名ごとに、20列のうち M の上位30% に入った列の数
function nameCols(set, X) {
  const c = {};
  for (const r of cols(set)) for (const n of r.rd[X].mNames) c[n] = (c[n] || 0) + 1;
  return c;
}
module.exports = { db, TIERS, TNAME, SEEDS, MODES, has, row, cols, k0of, ko2of, four, fourOk, brokeList, tierOk, cell, passCount, median, pushOut, nameCols, NON_M5 };
