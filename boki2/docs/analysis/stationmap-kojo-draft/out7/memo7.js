// 版0.7：out6/memo6.js の写し（PLAN.md 13.1 の (ii)。変えた所：out7 を読む・K0 と T_K0 を除く・MEMO_FIXED の2つの形を1回で両方出す）。
// 暗記の見方 (ii)（PLAN.md 12.9）：カードに出しうる値だけで、勝つ M を当てられるか。線にしない、材料。
// 入力：out7/*.txt の SUMMARY6 の mDetail（M の候補地ごとの値と、12の世界ごとの [上位30%, 開店の前のライバル, 見込みの客/日, 家賃, 利益(万)]）
// 規則：(ii-1) 1つの値の大きい順か小さい順で、世界ごとに M から2か所を選ぶ。向きは seed 6 で当たりの良いほう。
//       (ii-2) 2つの値の順位の和で選ぶ。値の組と向きの全部から seed 6 でいちばん当たる組を選ぶ。
//       どちらも seed 6 で決め、seed 18・30・42・54 で当たり（選んだうち上位30%に入った数÷選んだ数）を測る。
//       比べ：(i) 覚えた2か所（table6.md 7章と同じ）・無作為（M の上位30%の数÷M の数）。
// 使い方：node out7/memo7.js > out7/memo7.md
const fs = require('fs');
const path = require('path');
const D6 = __dirname;
const SPANS = ['s214', 's45', 's65', 's79']; const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const tag = (txt, t) => { const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
// 値：固定（候補地）と世界ごと（w の列）
const VALS = {
  F: (m) => m.F, W: (m) => m.W, R: (m) => (m.R == null ? 0 : m.R), eat: (m) => m.eat, osm500: (m) => m.osm500, day: (m) => m.day,
  n0: (m, k) => m.w[k][1], dem: (m, k) => m.w[k][2], rent: (m, k) => m.w[k][3],
};
// 環境 MEMO_FIXED=1：候補地ごとに決まった値（F・W・R・eat・osm500・day）だけで当てる。世界ごとの値（n0・dem・rent）はゲームの中の計算の答えに近いので外す（12/9、出力を見たあとに足した：PLAN-after 12.C）
let NAMES = Object.keys(VALS);
const runs = {};
for (const f of fs.readdirSync(D6)) { const m = f.match(/^(.+)_(s\d+)_so(\d+)\.txt$/); if (!m || m[1] === 'K0' || m[1] === 'T_K0') continue; const t = fs.readFileSync(path.join(D6, f), 'utf8'); const s6 = tag(t, 'SUMMARY6'); if (!s6 || !s6.mDetail) continue; (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = s6.mDetail; }
// 規則 rule：(m, k) → 点（大きいほど選ぶ）。世界 k ごとに上の2か所を選ぶ
const hitOf = (md, score) => { const K = md[0].w.length; let hit = 0, n = 0; for (let k = 0; k < K; k++) { const s = md.map((m, i) => [score(m, k), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 2); for (const [, i] of s) { n++; hit += md[i].w[k][0] ? 1 : 0; } } return n ? hit / n : 0; };
const rankScore = (md, name, dir) => { const K = md[0].w.length; const R = []; for (let k = 0; k < K; k++) { const v = md.map((m, i) => [dir * VALS[name](m, k), i]).sort((a, b) => b[0] - a[0]); const r = new Array(md.length); v.forEach(([, i], j) => (r[i] = j)); R.push(r); } return R; };
function mkRules() {
rules1 = []; for (const n of NAMES) for (const d of [1, -1]) rules1.push({ name: `${n}${d > 0 ? '↑' : '↓'}`, f: (md) => (m, k) => d * VALS[n](m, k) });
rules2 = []; for (let a = 0; a < NAMES.length; a++) for (let b = a + 1; b < NAMES.length; b++) for (const da of [1, -1]) for (const db of [1, -1]) {
  const na = NAMES[a], nb = NAMES[b];
  rules2.push({ name: `${na}${da > 0 ? '↑' : '↓'}＋${nb}${db > 0 ? '↑' : '↓'}`, f: (md) => { const ra = rankScore(md, na, da), rb = rankScore(md, nb, db); const idx = new Map(md.map((m, i) => [m, i])); return (m, k) => -(ra[k][idx.get(m)] + rb[k][idx.get(m)]); } });
}
}
let rules1, rules2;
const out = []; const P = (x) => out.push(x);

P('# 暗記の見方 (ii)：カードに出しうる値だけで勝つ M を当てる（台本 `out7/memo7.js`。PLAN.md 13.1・12.9）');
P('');
P(`- 作った時刻：${new Date().toISOString()}。読んだ組：${Object.keys(runs).length}（out7 の SUMMARY6 の mDetail がある組）`);
P('- 値：F（人通り＝段×歩き×属性。仕組みの倍率のあと）・W（働き手）・R（住む人）・eat（宿泊飲食の事業所）・osm500（500m のラーメン店）・day（昼の人の割合）は候補地ごとに固定。n0（開店の前のライバル）・dem（見込みの客/日）・rent（家賃）は世界ごと。↑は大きい順、↓は小さい順。');
P('- 当たり＝世界ごとに選んだ2か所のうち、その世界で上位30%に入った割合（12の世界の平均）。seed 6 で規則を決め、seed 18〜54 の4つで測った平均。無作為＝M の上位30%の数÷M の数の平均。');
P('');
for (const fixed of [false, true]) {
  NAMES = Object.keys(VALS).filter((n) => !fixed || !['n0', 'dem', 'rent'].includes(n)); mkRules();
  P(''); P(fixed ? '## 決まった値だけ（F・W・R・eat・osm500・day。世界ごとの n0・dem・rent を外す）' : '## 全部の値');
  P('');
P('| 組 | 段の比 | (ii-1) seed 6 で選んだ規則 | (ii-1) 当たり | (ii-2) seed 6 で選んだ規則 | (ii-2) 当たり | (i) 覚えた2か所の当たり | 無作為 |');
P('|---|---|---|---|---|---|---|---|');
const avg = (a) => (a.length ? a.reduce((t, x) => t + x, 0) / a.length : null);
const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)}%`);
for (const g of Object.keys(runs).sort()) for (const s of SPANS) {
  const a = runs[g][`${s}_6`]; if (!a) continue; const later = SEEDS.slice(1).map((so) => runs[g][`${s}_${so}`]).filter(Boolean); if (!later.length) continue;
  const best = (rules) => rules.map((r) => ({ r, h: hitOf(a, r.f(a)) })).sort((x, y) => y.h - x.h)[0];
  const b1 = best(rules1), b2 = best(rules2);
  const h1 = avg(later.map((md) => hitOf(md, b1.r.f(md)))), h2 = avg(later.map((md) => hitOf(md, b2.r.f(md))));
  const perM = (md) => md.map((m) => m.w.reduce((t, x) => t + (x[0] ? 1 : 0), 0));
  const p6 = perM(a); const opm = (m) => m.w.reduce((t, x) => t + x[4], 0); const two = p6.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0] || opm(a[y[1]]) - opm(a[x[1]])).slice(0, 2).map(([, i]) => a[i].id);
  const hi = avg(later.map((md) => { const pm = perM(md); return md.reduce((t, m, i) => t + (two.includes(m.id) ? pm[i] : 0), 0) / 24; }));
  const rnd = avg(later.map((md) => perM(md).reduce((t, x) => t + x, 0) / (md.length * md[0].w.length)));
  P(`| ${g} | ${SPANL[s]} | ${b1.r.name}（seed 6 ${pct(b1.h)}） | ${pct(h1)} | ${b2.r.name}（seed 6 ${pct(b2.h)}） | ${pct(h2)} | ${pct(hi)} | ${pct(rnd)} |`);
}
}
process.stdout.write(out.join('\n') + '\n');
