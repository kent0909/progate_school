// loss5.js の20列の出力（L_*.txt）から、湾岸でない工場18か所の負けの内訳の表を作る（手で写さない）。出力：loss5.md
const fs = require('fs'), path = require('path');
const D = __dirname; const spans = ['s214', 's45', 's65', 's79'], seeds = [6, 18, 30, 42, 54];
const cols = []; const missing = [];
for (const sp of spans) for (const so of seeds) { const f = path.join(D, `L_${sp}_so${so}.txt`); if (!fs.existsSync(f)) { missing.push(`${sp}_so${so}`); continue; }
  const l = fs.readFileSync(f, 'utf8').split('\n').find((x) => x.startsWith('LOSS5 ')); if (!l) { missing.push(`${sp}_so${so}`); continue; } cols.push(JSON.parse(l.slice(6))); }
const med = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const rng = (a) => `${Math.min(...a)}〜${Math.max(...a)}`;
const names = { noComp: '競合', noK3: '広い店（K3）', rentFl: '家賃', noCap: '席と人の上限', noSplit: '昼夜の上限の分け方', asJut: '「工場」の札（属性の表）' };
const subs = { jF: '人通りの属性の倍率 0.6', jPref: '相場の値段 800円', jMix: '客層と暦', jRet: '常連の倍率' };
const towns = cols[0].sites.map((s) => s.town);
const L = [];
L.push('# 湾岸でない工場18か所の負けの内訳（KO2、試しの台本。正本ではない）', '');
L.push(`台本 \`loss5.js\`（反実仮想を1つずつ）→ この表は \`loss5-table.js\` が \`L_*.txt\` から作った。列：段の比 2.14・4.5・6.5・7.9 × seed 6・18・30・42・54 の **${cols.length}/20**（出力のない列：${missing.length ? missing.join('・') : 'なし'}）。`, '');
L.push('## 0. 確かめ（base が out4 の候補地ごとの利益と同じか）');
let diff = 0, same = 0; for (const c of cols) for (const s of c.sites) { if (Math.abs(s.op - s.opOut) <= 1) same++; else diff++; }
L.push(`- 候補地×列 ${same + diff} のうち、out4 の \`工場の候補地ごと\` の利益（万、丸め）と ±1万以内で同じ ${same}・違う ${diff}`, '');
L.push('## 1. 18か所の内訳（20列の中央値。Δ＝その1つだけ外したときの利益の増え方、万円/年）');
L.push('「差」＝上位30%の線 − 利益（20列の中央値）。「1つで線に届く列」＝そのΔが差以上になる列の数（/20）。「要る客の倍率」＝潜在客に掛けて12の世界の平均が線に届く倍率の中央値（>8 は8倍でも届かない）。');
L.push('| # | 町 | 型 | day | 従業者 | 夜間人口 | 昼の需要/夜の需要（7.9・2.14、seed 6） | 利益（20列の幅） | 差（中央） | 競合 | 広い店 | 家賃 | 上限 | 昼夜の分け | 「工場」の札 | 札の内訳：人通り・値段・客層と暦・常連 | 1つで線に届く列 | 要る客の倍率 | いちばん大きい負け |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const causeCount = {}; const rows = [];
towns.forEach((t, i) => {
  const ss = cols.map((c) => ({ ...c.sites.find((x) => x.town === t), line: c.line, span: c.span, SO: c.SO }));
  const s0 = ss[0]; const gap = ss.map((s) => s.line - s.op);
  const dmed = Object.fromEntries(Object.keys(names).map((k) => [k, med(ss.map((s) => s.d[k]))]));
  const smed = Object.fromEntries(Object.keys(subs).map((k) => [k, med(ss.map((s) => s.d[k]))]));
  const reach = Object.fromEntries(Object.keys(names).map((k) => [k, ss.filter((s) => s.d[k] >= s.line - s.op).length]));
  const big = Object.entries(dmed).sort((a, b) => b[1] - a[1])[0]; causeCount[names[big[0]]] = (causeCount[names[big[0]]] || 0) + 1;
  const needs = ss.map((s) => (s.need === '>8' ? 9 : s.need)); const nmed = med(needs);
  const d79 = ss.find((s) => s.span === 's79' && s.SO === 6), d214 = ss.find((s) => s.span === 's214' && s.SO === 6);
  rows.push({ t, kind: s0.kind, dmed, smed, gap: med(gap), nmed });
  L.push(`| ${i + 1} | ${t} | ${s0.kind} | ${s0.day} | ${s0.W} | ${s0.R == null ? '—' : s0.R} | ${d79.demL}/${d79.demN}・${d214.demL}/${d214.demN} | ${rng(ss.map((s) => s.op))} | ${med(gap)} | ${dmed.noComp} | ${dmed.noK3} | ${dmed.rentFl} | ${dmed.noCap} | ${dmed.noSplit} | ${dmed.asJut} | ${smed.jF}・${smed.jPref}・${smed.jMix}・${smed.jRet} | ` +
    Object.entries(reach).filter(([, v]) => v > 0).map(([k, v]) => `${names[k]} ${v}`).join('・') + (Object.values(reach).every((v) => v === 0) ? 'なし' : '') + ` | ${nmed > 8 ? '>8' : +nmed.toFixed(3)} | ${names[big[0]]}（${big[1]}） |`);
});
L.push('');
L.push('## 2. まとめ（上の表から数えた）');
L.push(`- いちばん大きい負け（Δの中央値が最大の項）：` + Object.entries(causeCount).map(([k, v]) => `${k} ${v}`).join('・'));
const cnt = (f) => rows.filter(f).length;
L.push(`- 「工場」の札（属性の表）のΔが、ほかの5つのΔの和より大きい所：${cnt((r) => r.dmed.asJut > r.dmed.noComp + Math.max(0, r.dmed.noK3) + r.dmed.rentFl + r.dmed.noCap + Math.max(0, r.dmed.noSplit))}/18`);
L.push(`- 広い店（K3）のΔが正（K3 を外すと利益が上がる＝広い店が負けを足している）所：${cnt((r) => r.dmed.noK3 > 0)}/18。負（広い店が助けている）所：${cnt((r) => r.dmed.noK3 < 0)}/18`);
L.push(`- 席と人の上限のΔが10万以上の所：${cnt((r) => r.dmed.noCap >= 10)}/18（${rows.filter((r) => r.dmed.noCap >= 10).map((r) => r.t).join('・')}）`);
L.push(`- 競合のΔが50万以上の所：${cnt((r) => r.dmed.noComp >= 50)}/18（${rows.filter((r) => r.dmed.noComp >= 50).map((r) => r.t).join('・')}）`);
L.push(`- 家賃を下限にしたΔが30万以上の所：${cnt((r) => r.dmed.rentFl >= 30)}/18`);
L.push(`- 要る客の倍率（中央）：1.5倍以下 ${cnt((r) => r.nmed <= 1.5)}・1.5〜2倍 ${cnt((r) => r.nmed > 1.5 && r.nmed <= 2)}・2〜3倍 ${cnt((r) => r.nmed > 2 && r.nmed <= 3)}・3倍超 ${cnt((r) => r.nmed > 3)}`);
L.push(`- 札の内訳で最大の項：` + Object.entries(rows.reduce((m, r) => { const k = Object.entries(r.smed).sort((a, b) => b[1] - a[1])[0][0]; m[subs[k]] = (m[subs[k]] || 0) + 1; return m; }, {})).map(([k, v]) => `${k} ${v}`).join('・'));
L.push('', '## 3. 読み方の注意');
L.push('- Δは1つずつ外した反実仮想で、足し合わせても総和にはならない（重なり・打ち消しがある）。「差」を埋める組み合わせは試し（out5/）で見る。');
L.push('- 「工場」の札（asJut）は、属性の表（人通りの倍率・客層・暦・相場の値段・常連）を住宅地のものに替えたときの差。ライバルのくじ（λ・型の重み）は工場のまま。');
L.push('- 家賃の項は、坪の家賃を下限（13,000円）にしたときの差。18か所の多くは既に下限か近いので、家賃をこれより下げる手はこの台本の家賃の式の外（家賃の式は R0×(地価/1e7)^b の下限つき）。');
fs.writeFileSync(path.join(D, 'loss5.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
