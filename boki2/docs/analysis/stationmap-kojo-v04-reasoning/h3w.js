// 論証の検査役（版0.4 の検査）：(d) H3w（湾岸の中央≦全体の中央）と湾岸の上位の数 w の関係、(e) 残りの工場（湾岸でない）の上位の数、
// ほかの属性に同じ H3 の形（属性の中央≦全体の中央）を当てたとき。入力は out3・out4・前の論証の検査役の out の SUMMARY3 と「属性ごと」の行。
// 使い方：node h3w.js > h3w.md
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..');
const dirs = ['stationmap-kojo-draft/out3', 'stationmap-kojo-draft/out4', 'stationmap-kojo-v03-reasoning/out'];
const rows = [];
for (const d of dirs) for (const f of fs.readdirSync(path.join(D, d))) {
  if (!f.endsWith('.txt') || /^(X1|X2|repro|summary|thr)/.test(f)) continue;
  const t = fs.readFileSync(path.join(D, d, f), 'utf8'); const m = t.match(/^SUMMARY3 (.*)$/m); if (!m) continue;
  const s = JSON.parse(m[1]); const a = t.match(/^属性ごと (.*)$/m);
  const med = {}; if (a) for (const x of a[1].split(' | ')) { const mm = x.match(/^(\w+):(\d+)か所 利益(-?\d+)万/); if (mm) med[mm[1]] = +mm[3]; }
  rows.push({ d: d.split('/').pop(), f: f.replace('.txt', ''), wN: s.wN, wTop: s.wTop, wMed: s.wMed, allMed: s.allMed, H3w: s.wpass && s.wpass.H3w, rN: s.rN, rTop: s.rTop, rMed: s.rMed, kTop: s.kTop, med, over: s.over });
}
const P = console.log;
P('# (d)(e) H3w と w の関係・残りの工場・ほかの属性の H3 の形（h3w.js が作る）\n');
P(`- 読んだ列：${rows.length}（${dirs.join('・')} の SUMMARY3 のある出力。足しの X1・X2・repro は除く）\n`);
// (d) w と H3w
const by = {}; for (const r of rows) { if (!r.wN) continue; const half = r.wTop > Math.floor(r.wN / 2) ? '過半' : (2 * r.wTop === r.wN ? 'ちょうど半分' : '半分未満'); const k = `${half}`; by[k] = by[k] || { n: 0, h3ok: 0 }; by[k].n++; if (r.H3w) by[k].h3ok++; }
P('## 1. 湾岸のうち上位30%に入る数 w が湾岸の数 n の過半か（平均の順位）と、H3w ○ の列の数\n');
P('| w の位置 | 列 | H3w ○ |'); P('|---|---|---|');
for (const [k, v] of Object.entries(by)) P(`| ${k} | ${v.n} | ${v.h3ok} |`);
P('\n（w が n の過半なら、湾岸の中央の候補地は上位30%の中にいるので、湾岸の中央は全体の中央より上になる。だから H3w は必ず×。表はそれを列で確かめた数）\n');
// n=7 の今の地図で、⑪k（kTop≧3）と H1w（w≦3）と H3w が同時に○の列
const cur = rows.filter((r) => r.wN === 7);
const cnt = (f) => cur.filter(f).length;
P('## 2. 今の地図（湾岸7か所）の列：w ごとの ⑪k・H1w・H3w\n');
P('| w | 列 | ⑪k ○（工場の上位≧3） | H1w ○（w≦3） | H3w ○ | 3つとも ○ | 湾岸でない工場が上位に入った列 |'); P('|---|---|---|---|---|---|---|');
for (let w = 0; w <= 7; w++) { const a = cur.filter((r) => r.wTop === w); if (!a.length) continue;
  P(`| ${w} | ${a.length} | ${a.filter((r) => r.kTop >= 3).length} | ${a.filter((r) => r.wTop <= 3).length} | ${a.filter((r) => r.H3w).length} | ${a.filter((r) => r.kTop >= 3 && r.wTop <= 3 && r.H3w).length} | ${a.filter((r) => r.kTop > r.wTop).length} |`); }
// (e) 残りの工場
P('\n## 3. 残りの工場（湾岸でない。今の地図で18か所）の上位30%の数と利益の中央（KO2・KO2T・K0 の out4 の P の列）\n');
P('| 組 | 列 | 残りの工場の上位30%の数（列ごと） | 残りの工場の中央（万、最小〜最大） | 全体の中央（万） |'); P('|---|---|---|---|---|');
for (const g of ['P_K0_', 'P_KO2_', 'P_KO2T_']) { const a = rows.filter((r) => r.d === 'out4' && r.f.startsWith(g));
  P(`| ${g.slice(2, -1)} | ${a.length} | ${a.map((r) => r.rTop).join('・')} | ${Math.min(...a.map((r) => r.rMed))}〜${Math.max(...a.map((r) => r.rMed))} | ${Math.min(...a.map((r) => r.allMed))}〜${Math.max(...a.map((r) => r.allMed))} |`); }
// ほかの属性の H3 の形
P('\n## 4. ほかの属性に同じ形（属性の利益の中央 ≦ 全体の中央）を当てる（out4 の P の列。○ の列の数／列）\n');
P('| 組 | 段の比 | 列 | hanka | shogyo | office | shoten | jutaku | kojo（25） | 湾岸（H3w） |'); P('|---|---|---|---|---|---|---|---|---|---|');
for (const g of ['K0', 'KO2', 'KO2T']) for (const s of ['s214', 's45', 's65', 's79']) { const a = rows.filter((r) => r.d === 'out4' && r.f.startsWith(`P_${g}_${s}_`));
  const ok = (t) => `${a.filter((r) => r.med[t] != null && r.med[t] <= r.allMed).length}`; P(`| ${g} | ${s} | ${a.length} | ${ok('hanka')} | ${ok('shogyo')} | ${ok('office')} | ${ok('shoten')} | ${ok('jutaku')} | ${ok('kojo')} | ${a.filter((r) => r.H3w).length} |`); }
P('\n属性の中央（万、KO2・seed 6）：');
for (const s of ['s214', 's45', 's65', 's79']) { const r = rows.find((x) => x.d === 'out4' && x.f === `P_KO2_${s}_so6`); P(`- ${s}：全体 ${r.allMed}・` + Object.entries(r.med).map(([k, v]) => `${k} ${v}`).join('・') + `・湾岸 ${r.wMed}`); }
