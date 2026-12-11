// 版0.5 の表（PLAN.md 11.5 を式に写す。合否の線は PLAN 11.1 のまま。出力を並べるだけ）
// 入力：out5/{A,B}_<組>_<段>_so<seed>.txt の SUMMARY5・SUMMARY 行、out4/P_K0_*・P_KO2_* の SUMMARY3・SUMMARY 行
// 使い方：node out5/table5.js > out5/table5.md
const fs = require('fs');
const path = require('path');
const D5 = __dirname;
const D4 = path.join(__dirname, '..', 'out4');
const SPANS = ['s214', 's45', 's65', 's79'];
const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'];
const ATTR = ['kojo', 'shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const line = (f, tag) => { if (!fs.existsSync(f)) return null; const l = fs.readFileSync(f, 'utf8').split('\n').find((x) => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
const med = (a) => { const b = a.filter((v) => v != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
// 基準（out4）
const base = {};
for (const g of ['K0', 'KO2']) for (const s of SPANS) for (const so of SEEDS) {
  const f = path.join(D4, `P_${g}_${s}_so${so}.txt`);
  const s3 = line(f, 'SUMMARY3'); const s1 = line(f, 'SUMMARY');
  if (!s3 || !s1) continue;
  const c11 = Object.fromEntries(Object.entries(s1.c11).map(([k, v]) => [k, +String(v).split('/')[0]]));
  base[`${g}_${s}_${so}`] = { kTop: s3.kTop, mTop: s3.rTop, mMed: s3.rMed, wTop: s3.wTop, wN: s3.wN, passB: s3.passB, c11, k3: s3.kTop >= 3 };
}
// 出力（out5）
const jobsAll = fs.readFileSync(path.join(D5, 'jobs5.txt'), 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/)[0]);
const extraJobs = fs.existsSync(path.join(D5, 'jobs5b.txt')) ? fs.readFileSync(path.join(D5, 'jobs5b.txt'), 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/)[0]) : [];
const runs = {};
let done = 0; const undone = [];
for (const j of [...jobsAll, ...extraJobs]) {
  const f = path.join(D5, j + '.txt');
  const s5 = line(f, 'SUMMARY5');
  if (!s5) { undone.push(j); continue; }
  done++;
  const m = j.match(/^([AB]_.+)_(s\d+)_so(\d+)$/); if (!m) continue;
  const [, grp, s, so] = m;
  (runs[grp] = runs[grp] || {})[`${s}_${so}`] = s5;
}
const out = [];
const P = (x) => out.push(x);
P('# out5 の表（版0.5。台本 `out5/table5.js` が出力を並べる。線は PLAN.md 11.1、当てはめは 11.5）');
P('');
P(`- 回した本数：${done} / ${jobsAll.length + extraJobs.length}（jobs5.txt ${jobsAll.length}本${extraJobs.length ? `＋jobs5b.txt ${extraJobs.length}本` : ''}）。**回していない本数：${undone.length}**${undone.length ? '（' + undone.slice(0, 12).join('・') + (undone.length > 12 ? ' ほか' : '') + '）' : ''}`);
P(`- 作った時刻：${new Date().toISOString()}`);
P('- 列＝段の比4つ（2.14・4.5・6.5・7.9）× seed 5つ（6・18・30・42・54）＝20列。⑪k は線3（決定10）。H2m の「判定なし」は○に数えない。');
P('');
// 1. 基準
P('## 1. 基準（out4 の P_K0・P_KO2、線を3にして数え直した ⑪k と M の上位30%の数）');
P('');
P('| 組 | 段の比 | seed 6・18・30・42・54 の工場の上位30%（kTop） | ⑪k（3以上）の○ | M の上位30%（rTop） | 湾岸の上位30%（wTop/7） |');
P('|---|---|---|---|---|---|');
for (const g of ['K0', 'KO2']) for (const s of SPANS) {
  const r = SEEDS.map((so) => base[`${g}_${s}_${so}`]);
  P(`| ${g} | ${SPANL[s]} | ${r.map((x) => x ? x.kTop : '—').join('・')} | ${r.filter((x) => x && x.k3).length}/5 | ${r.map((x) => x ? x.mTop : '—').join('・')} | ${r.map((x) => x ? x.wTop : '—').join('・')} |`);
}
P('');
// 2. 案ごとの判定
const judge = (grp, useH1w) => {
  const R = runs[grp] || {};
  const keys = ['⑪k', '⑪m', 'H1m', 'H2m', ...(useH1w ? ['H1w'] : [])];
  const ok = (s5) => s5 && keys.every((k) => s5.pass5[k] === true);
  const brokeK0 = (s, so) => { const b = base[`K0_${s}_${so}`]; const s5 = R[`${s}_${so}`]; if (!b || !s5) return null; return CHK.filter((c) => b.passB[c] && !s5.passB[c]); };
  const per = {};
  for (const s of SPANS) {
    const a = R[`${s}_6`]; const aOk = ok(a); const aBr = brokeK0(s, 6);
    const nOk = SEEDS.filter((so) => ok(R[`${s}_${so}`])).length;
    const nBr = SEEDS.filter((so) => { const b = brokeK0(s, so); return b && b.length; }).length;
    const nHave = SEEDS.filter((so) => R[`${s}_${so}`]).length;
    per[s] = { a: aOk && aBr && aBr.length === 0, b: nOk >= 3, c: nBr <= 2 && aBr && aBr.length === 0, nOk, nBr, nHave };
  }
  // ⑫a（7.3）：段の比 7.9 の5つの seed
  const S = SEEDS.filter((so) => base[`K0_s79_${so}`] && base[`K0_s79_${so}`].passB['⑫a']);
  let c12 = 'seed がそろわない';
  if (SEEDS.every((so) => R[`s79_${so}`])) {
    if (S.length <= 2) c12 = `分けられない（K0 が○の seed ${S.length}）`;
    else { const x = S.filter((so) => !R[`s79_${so}`].passB['⑫a']).length; c12 = x > S.length / 2 ? `壊す（${x}/${S.length}）` : `壊さない（${x}/${S.length}）`; }
  }
  const allSp = SPANS.filter((s) => per[s].a && per[s].b && per[s].c);
  const c12ok = !/^壊す/.test(c12);
  const verdict = allSp.length === 4 && c12ok ? '通る' : allSp.length ? `段の比しだい（${allSp.map((s) => SPANL[s]).join('・')} で満たす）` : '通らない';
  return { per, c12, verdict };
};
const grps = Object.keys(runs).sort((a, b) => {
  const o = (g) => { const m = g.match(/^A_m(\d+)_(hi|mid|lo)$/); return m ? [0, +m[1], { hi: 0, mid: 1, lo: 2 }[m[2]]] : [1, 0, 0, g]; };
  const x = o(a); const y = o(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return a < b ? -1 : 1;
});
P('## 2. 案×点ごとの合否の数（20列のうち○の列の数。H2m の「判定なし」の列の数は別に書く）');
P('');
P('| 組 | 回した列 | ⑪k | ⑪m | H1m | H2m（判定なし） | H1w | 5つ全部 | H1w を除く4つ | M の上位30%の数（20列の中央・最小〜最大） | M が1以上の列 | hitM の中央 | M の利益の中央の KO2 との差（万、中央） |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const eff = {};
for (const g of grps) {
  const R = runs[g]; const v = Object.entries(R);
  const c = (k) => v.filter(([, s5]) => s5.pass5[k] === true).length;
  const nn = v.filter(([, s5]) => s5.pass5.H2m === null).length;
  const all5 = v.filter(([, s5]) => ['⑪k', '⑪m', 'H1m', 'H2m', 'H1w'].every((k) => s5.pass5[k] === true)).length;
  const all4 = v.filter(([, s5]) => ['⑪k', '⑪m', 'H1m', 'H2m'].every((k) => s5.pass5[k] === true)).length;
  const mt = v.map(([, s5]) => s5.mTop);
  const ge1 = mt.filter((x) => x >= 1).length;
  const dMed = med(v.map(([k, s5]) => { const b = base[`KO2_${k}`]; return b ? s5.mMed - b.mMed : null; }));
  eff[g] = { ge1, dMed, n: v.length };
  P(`| ${g} | ${v.length} | ${c('⑪k')} | ${c('⑪m')} | ${c('H1m')} | ${c('H2m')}（${nn}） | ${c('H1w')} | ${all5} | ${all4} | ${med(mt)}・${Math.min(...mt)}〜${Math.max(...mt)} | ${ge1} | ${med(v.map(([, s5]) => s5.hitM))} | ${dMed == null ? '—' : (dMed > 0 ? '+' : '') + dMed} |`);
}
P('');
P('## 3. 11.4 の「効いた案」（上の端の点で M の上位30%が1以上の列が20列のうち10列以上。m10 は組み合わせに入れない）');
P('');
for (let i = 1; i <= 10; i++) { const g = `A_m${i}_hi`; const e = eff[g]; P(`- m${i}：${e ? `${e.ge1}/${e.n} 列 → ${e.n < 20 ? '20列そろわず判定しない' : e.ge1 >= 10 ? (i === 10 ? '効いた（組み合わせに入れない）' : '効いた') : '効かない'}。M の利益の中央の KO2 との差の中央 ${e.dMed}万` : '未回'}`); }
P('');
P('## 4. 当てはめ（11.5 の2。(a) seed 6 の4つの段の比で全部○かつ壊れ0 (b) 各段の比で5 seed の過半で○ (c) 壊れ（⑫a を除く、K0 と対）が seed 6 で0・過半の seed に出ない (d) ⑫a は 7.3）');
P('');
P('| 組 | 5つ（H1w を含む） | 段の比ごと a/b/c（○の seed 数・壊れの seed 数） | 4つ（H1w を除く） | 段の比ごと a/b/c | ⑫a（7.3、段の比 7.9） |');
P('|---|---|---|---|---|---|');
const fmt = (p) => SPANS.map((s) => `${SPANL[s]}:${p[s].a ? 'a' : '-'}${p[s].b ? 'b' : '-'}${p[s].c ? 'c' : '-'}(${p[s].nOk}/${p[s].nHave}・壊${p[s].nBr})`).join(' ');
for (const g of grps) { const j5 = judge(g, true); const j4 = judge(g, false); P(`| ${g} | ${j5.verdict} | ${fmt(j5.per)} | ${j4.verdict} | ${fmt(j4.per)} | ${j5.c12} |`); }
P('');
P('## 5. 壊れ（⑫a を除く）：同じ段の比・同じ seed の K0 で○、この組で×になった検査と、その列の数（20列のうち）。右は KO2 と対');
P('');
P('| 組 | K0 と対で壊れた検査（列の数） | KO2 と対で壊れた検査（列の数） |');
P('|---|---|---|');
for (const g of grps) {
  const R = runs[g]; const cK0 = {}; const cKO = {};
  for (const [k, s5] of Object.entries(R)) {
    for (const [nm, cnt] of [['K0', cK0], ['KO2', cKO]]) { const b = base[`${nm}_${k}`]; if (!b) continue; for (const c of CHK) if (b.passB[c] && !s5.passB[c]) cnt[c] = (cnt[c] || 0) + 1; }
  }
  const f = (o) => Object.keys(o).length ? Object.entries(o).map(([k, v]) => `${k} ${v}`).join('・') : 'なし';
  P(`| ${g} | ${f(cK0)} | ${f(cKO)} |`);
}
P('');
P('## 6. 押し出し：属性ごとの上位30%の数の、KO2 の同じ列との差（20列の中央・最小〜最大）');
P('');
P(`| 組 | ${ATTR.join(' | ')} |`);
P(`|---|${ATTR.map(() => '---').join('|')}|`);
for (const g of grps) {
  const R = runs[g];
  const cells = ATTR.map((a) => { const d = Object.entries(R).map(([k, s5]) => { const b = base[`KO2_${k}`]; return b ? s5.c11[a] - b.c11[a] : null; }).filter((x) => x != null); return d.length ? `${med(d)}・${Math.min(...d)}〜${Math.max(...d)}` : '—'; });
  P(`| ${g} | ${cells.join(' | ')} |`);
}
P('');
P('## 7. M の候補地ごとに、上位30%（平均の順位）に入った列の数（20列のうち）と、世界ごとの M の数の幅');
P('');
const names = new Set(); for (const g of grps) for (const s5 of Object.values(runs[g])) for (const o of s5.mSites) names.add(o.town);
const nl = [...names];
P(`| 組 | ${nl.join(' | ')} | 世界ごとの M の数（全列の最小〜最大） |`);
P(`|---|${nl.map(() => '---').join('|')}|---|`);
for (const g of grps) {
  const R = Object.values(runs[g]);
  const cnt = nl.map((t) => R.filter((s5) => s5.mNames.includes(t)).length);
  const ws = R.flatMap((s5) => s5.mWorld);
  P(`| ${g} | ${cnt.join(' | ')} | ${Math.min(...ws)}〜${Math.max(...ws)} |`);
}
P('');
P('## 8. 段の比 7.9 の5つの seed で、M の上位30%の名が変わるか（暗記の見方：seed ごとの名）');
P('');
for (const g of grps) {
  const R = runs[g]; const rows = SEEDS.map((so) => R[`s79_${so}`] ? `so${so}: ${R[`s79_${so}`].mNames.join('・') || '（なし）'}` : `so${so}: 未回`);
  P(`- ${g}：${rows.join(' ／ ')}`);
}
process.stdout.write(out.join('\n') + '\n');
