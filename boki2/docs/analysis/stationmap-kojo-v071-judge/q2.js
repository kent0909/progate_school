// q2.js — 問い2：K の行のうち数で確かめられるものを自分で数える。node q2.js > q2.md
'use strict';
const fs = require('fs'), path = require('path');
const J = require('./jl.js');
const { g, col, rng, med, TI, SO } = J;
const out = []; const P = s => out.push(s);
P('# q2（判定役。K の行の数の確かめ。`node q2.js > q2.md`）');
// K9：mJ1 元較正の壊れを seed ごとに
P('\n## K9 mJ1（元較正）の壊れ（書き手のまま）');
for (const [X, rd, t] of [['T', 'top', '45'], ['A', 'top', '214']]) {
  const b = SO.map(o => `${o}:${J.broken('mJ1', t, o, X, 'w').join('+') || '0'}`).join(' ');
  const four = SO.map(o => J.four(g('mJ1', t, o), X, rd) ? '○' : '×').join('');
  const no5 = J.tier('mJ1', t, X, rd, 'w', { no5: true });
  P(`- ${X}${rd} ${t}：段の比を満たす ${J.tier('mJ1', t, X, rd, 'w')}・⑪5 を外すと ${no5}・4本 ${four}・壊れ ${b}`);
}
const c18 = s => J.n12(s, ['T', 'A', 'B']), c18n5 = s => J.n12(s, ['T', 'A', 'B'], ['top', 'pos'], { no5: true });
P(`- mJ1 の18：${c18('mJ1')}→⑪5 を外すと ${c18n5('mJ1')}（T ${J.n12('mJ1', ['T'])}→${J.n12('mJ1', ['T'], ['top', 'pos'], { no5: true })}・A ${J.n12('mJ1', ['A'])}→${J.n12('mJ1', ['A'], ['top', 'pos'], { no5: true })}）`);
// K20：P6_mJ1_s030 の属性ごと減り（T、20列の中央）
P('\n## K20 P6_mJ1_s030 の属性ごとの差（T、KO2 との差、20列の中央）');
P('- ' + J.OTHER5.map(a => `${a} ${med(col('P6_mJ1_s030', (r, t, o) => r.R.T.c11[a] - g('KO2', t, o).R.T.c11[a]))}`).join('・'));
// K24：hitM
P('\n## K24 hitM（無作為）');
for (const s of ['mJ1', 'T_mJ1']) P(`- ${s}：全列 ${rng(col(s, r => r.hitM))}・seed 6 だけ ${rng(TI.map(t => g(s, t, 6).hitM))}`);
// K28：暗記 (i)（PLAN 12.9。同じ数の所は全部の取り方で範囲）
P('\n## K28 暗記 (i)：覚えた2か所の当たり（%。同じ数の取り方で範囲）');
function memo(s, t) {
  const p6 = g(s, t, 6).perM; const v = Object.entries(p6).sort((a, b) => b[1] - a[1]);
  const second = v[1][1]; const fixed = v.filter(x => x[1] > second).map(x => x[0]);
  const tie = v.filter(x => x[1] === second).map(x => x[0]);
  const need = 2 - fixed.length; const res = [];
  const comb = (arr, k, st = 0, cur = []) => { if (cur.length === k) { res.push([...fixed, ...cur]); return; } for (let i = st; i < arr.length; i++) comb(arr, k, i + 1, [...cur, arr[i]]); };
  comb(tie, need);
  const hits = res.map(pick => { let h = 0; for (const o of [18, 30, 42, 54]) for (const n of pick) h += g(s, t, o).perM[n]; return Math.round(100 * h / (24 * 4)); });
  return Math.min(...hits) === Math.max(...hits) ? `${hits[0]}` : `${Math.min(...hits)}〜${Math.max(...hits)}`;
}
for (const s of ['mJ1', 'T_mJ1', 'P6_mJ1_s030']) P(`- ${s}（2.14・4.5・6.5・7.9）：${TI.map(t => memo(s, t)).join('・')}`);
// K31・K49：jobs7.txt
P('\n## K31・K49 jobs7.txt の置き値');
const jobs = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'jobs7.txt'), 'utf8').split('\n').filter(Boolean);
const mixOf = l => { const j = JSON.parse(l.slice(l.indexOf('{'))); return JSON.stringify((j.mix) || {}); };
const setsBy = {}; for (const l of jobs) { const n = l.split(' ')[0].replace(/_s(214|45|65|79)_so\d+$/, ''); setsBy[mixOf(l)] = setsBy[mixOf(l)] || new Set(); setsBy[mixOf(l)].add(n); }
for (const m of ['{"m4":{"r":0.7}}', '{"m7":{"e":0.5}}', '{"m8":{"k":0.5}}', '{"m4":{"r":0.7},"m7":{"e":0.5}}', '{"m4":{"r":0.7},"m7":{"e":0}}'])
  P(`- mix ${m}：${setsBy[m] ? [...setsBy[m]].join('・') : '0組'}`);
// K55：⑪5 の余白（M でない5属性の「上位30% − max(2,⌈0.1n⌉)」の最小）と ok5 の一致
P('\n## K55 ⑪5 の余白の定義と ok5');
const code = { s: 'shogyo', t: 'shoten', j: 'jutaku', o: 'office', h: 'hanka' };
let n = 0, bad = 0; const margin = (r, X) => { const cnt = {}; for (const c of r.grp) if (code[c]) cnt[code[c]] = (cnt[code[c]] || 0) + 1; return Math.min(...J.OTHER5.map(a => r.R[X].c11[a] - Math.max(2, Math.ceil(0.1 * cnt[a])))); };
// grp は cachej にないので出力から読む
const D = J.D;
const grpOf = {}; // 地図ごとの grp（組の中で同じ）
const RE = /^(.+)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/;
for (const dir of [path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7'), path.join(__dirname, '..', 'stationmap-kojo-v071', 'out71')]) {
  for (const f of fs.readdirSync(dir).filter(f => RE.test(f))) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8'); const i = txt.indexOf('\nSUMMARY7 '); const j = txt.indexOf('\n', i + 1);
    const s7 = JSON.parse(txt.slice(i + 10, j < 0 ? undefined : j)); const [, set, t, o] = f.match(RE); const r = D[`${set}|${t}|${o}`];
    r.grp = s7.grp; r.top30 = s7.top30;
    for (const X of ['T', 'A']) { if (dir.endsWith('out7')) { n++; if ((margin(r, X) >= 0) !== r.R[X].ok5) bad++; } }
  }
}
P(`- out7 の升（出力×T・A）${n}・「余白≧0」と ok5 の食い違い ${bad}`);
P(`- K0：T ${rng(col('K0', r => margin(r, 'T')))}・T_K0：T ${rng(col('T_K0', r => margin(r, 'T')))}・mJ1：T ${rng(col('mJ1', r => margin(r, 'T')))}・K0 の ok5 ○ ${col('K0', r => r.R.T.ok5 ? 1 : 0).reduce((a, b) => a + b)}/20`);
// K54：kPos
P(`- K54 KO2 の kPos（T）：${rng(col('KO2', r => r.R.T.kPos))}・kPos≧3 ${col('KO2', r => r.R.T.kPos >= 3 ? 1 : 0).reduce((a, b) => a + b)}/20`);
// K66：P_ref の比（較正の形の組 ÷ 同じ地図・列の KO2）
P('\n## K66 P_ref の比（較正の形の組 ÷ 同じ地図・段の比・seed の KO2）');
const cal = J.sets().filter(s => !/^F_/.test(s) && !['KO2', 'T_KO2'].includes(s) && !/^P6_/.test(s));
let lo = 9, hi = 0, who = [];
for (const s of cal) for (const t of TI) for (const o of SO) { const v = g(s, t, o).Pref / g(J.KO2(s), t, o).Pref; if (v < lo) { lo = v; who[0] = s; } if (v > hi) { hi = v; who[1] = s; } }
P(`- P6 を除く較正の形 ${cal.length}組：${lo.toFixed(4)}（${who[0]}）〜${hi.toFixed(4)}（${who[1]}）`);
const cal7 = cal.filter(s => D[`${s}|79|6`].dir === 'out7'); lo = 9; hi = 0;
for (const s of cal7) for (const t of TI) for (const o of SO) { const v = g(s, t, o).Pref / g(J.KO2(s), t, o).Pref; lo = Math.min(lo, v); hi = Math.max(hi, v); }
P(`- out7 だけ ${cal7.length}組：${lo.toFixed(4)}〜${hi.toFixed(4)}`);
// K3 再掲は q1。K37：M の区は地図から
console.log(out.join('\n'));
