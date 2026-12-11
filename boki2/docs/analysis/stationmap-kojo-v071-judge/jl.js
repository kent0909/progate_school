// jl.js — 当てはめ（PLAN.md 12.1・13.1・7.3 の文から判定役が自分で書いた。lib71.js は読み込まない）
'use strict';
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'cachej.json'), 'utf8'));
const TI = ['214', '45', '65', '79'], TL = { 214: '2', 45: '4.5', 65: '6.5', 79: '7.9' };
const SO = [6, 18, 30, 42, 54];
const CHECKS = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑫b'];   // T の値で見る壊れ（13.1）
const OTHER5 = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const g = (s, t, o) => D[`${s}|${t}|${o}`];
const exists = s => SO.every(o => TI.every(t => g(s, t, o)));
const mapT = s => /^(F_)?T_/.test(s);                 // 直した地図
const K0 = s => mapT(s) ? 'T_K0' : 'K0';               // 壊れの相手
const KO2 = s => mapT(s) ? 'T_KO2' : 'KO2';            // 押し出し・湾岸の相手
// 4本
function four(r, X, rd, o = {}) {
  const x = r.R[X];
  const k = (rd === 'top' ? x.kTop : x.kPos) >= 3;
  const m = (rd === 'top' ? x.mTop : x.mPos) >= 2;
  const h1 = x.mTop <= (o.h1 != null ? o.h1 : Math.floor(r.mN / 2));
  const h2 = o.noH2 ? true : (x.F != null && x.W != null && x.F < 0.85 && x.W < 0.85);
  return k && m && h1 && h2;
}
// 壊れ（K0 で○・組で×）。mode：w＝書き手のまま、m2＝余白2、p＝⑬'
function broken(s, t, o, X, mode, opt = {}) {
  const r = g(s, t, o), b = g(K0(s), t, o), out = [];
  for (const c of CHECKS) if (b.pb[c] === true && r.pb[c] === false) out.push(c);
  if (!opt.no5 && b.R[X].ok5 && !r.R[X].ok5) out.push('⑪5');
  const bk = b.R[X].c13 >= 25, gk = r.R[X].c13 >= 25;
  if (mode === 'w' && bk && !gk) out.push('⑬');
  if (mode === 'm2' && (opt.alt2 ? (b.R[X].c13 - r.R[X].c13) >= 2 : (bk && !gk && (b.R[X].c13 - r.R[X].c13) >= 2))) out.push('⑬');  // opt.alt2＝K0 の○を問わない読み（感度だけ）
  if (mode === 'p') { const ok = v => v >= 0.5 && v <= 1.5; if (ok(b.R[X].lift) && !ok(r.R[X].lift)) out.push("⑬'"); }
  return out;
}
function tier(s, t, X, rd, mode, opt = {}) {
  const A = four(g(s, t, 6), X, rd, opt) && broken(s, t, 6, X, mode, opt).length === 0;
  const B = SO.filter(o => four(g(s, t, o), X, rd, opt)).length >= 3;
  const C = broken(s, t, 6, X, mode, opt).length === 0 && SO.filter(o => broken(s, t, o, X, mode, opt).length > 0).length <= 2;
  let Dd = true;
  if (t === '79') {
    const S = SO.filter(o => g(K0(s), '79', o).pb['⑫a'] === true);
    if (S.length >= 3) Dd = S.filter(o => g(s, '79', o).pb['⑫a'] === false).length * 2 <= S.length;
  }
  return A && B && C && Dd;
}
function mark(s, X, rd, mode, opt) {
  if (!exists(s) || !g(s, '79', 6).R[X]) return '—';
  const ok = TI.filter(t => tier(s, t, X, rd, mode, opt));
  return ok.length === 4 ? '○' : ok.length === 0 ? '×' : '△' + ok.map(t => TL[t]).join(',');
}
const MODES = ['w', 'm2', 'p'];
function n12(s, Xs = ['T', 'A'], rds = ['top', 'pos'], opt) {
  if (!exists(s)) return null;
  let n = 0; for (const X of Xs) for (const rd of rds) for (const m of MODES) if (mark(s, X, rd, m, opt) === '○') n++; return n;
}
const med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const rng = a => `${med(a)}（${Math.min(...a)}〜${Math.max(...a)}）`;
const col = (s, f) => { const a = []; for (const t of TI) for (const o of SO) a.push(f(g(s, t, o), t, o)); return a; };
const sets = () => [...new Set(Object.keys(D).map(k => k.split('|')[0]))].sort();
module.exports = { D, TI, SO, g, exists, mapT, K0, KO2, four, broken, tier, mark, n12, med, rng, col, sets, OTHER5, MODES };
