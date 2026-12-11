// 論証の検査役（版0.4 の検査）：筋 b。湾岸の働き手の項（K1・K5）を世界ごとに揺らした組（WVAR、平均は1）で、
//  ・覚えた規則（いつも東雲2丁目）の当たり
//  ・読む規則（その世界の湾岸で「働き手×その世界の倍率 fW」がいちばん大きい所を選ぶ。カードに倉庫の稼働が見える形）の当たり
//  ・工場の上位30%・湾岸の数・東雲の順位
// を、揺らさない KO2（out4 の X1_KO2_*.draws.json、seed 6）と並べる。使い方：node bvar.js > bvar.md
const fs = require('fs'), path = require('path');
const DR = process.env.DRAWS || '/tmp/claude-0/s/942484862789/scratchpad/draws';
const W = { '新木場4丁目': 514, '有明3丁目': 618, '辰巳3丁目': 860, '港南5丁目': 2913, '平和島3丁目': 1966, '新砂1丁目': 1885, '東雲2丁目': 3586 }; // out4/r1line4.md の従業者
const P = console.log;
const one = (label, f, txt) => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); const K = d[0].draws.length, NT = Math.round(0.3 * d.length);
  const wan = d.filter((o) => o.type === 'kojo' && W[o.town] != null); const kojo = d.filter((o) => o.type === 'kojo');
  let hitFix = 0, hitRead = 0, hitRnd = 0, kSum = 0, wSum = 0; const readPick = {};
  for (let k = 0; k < K; k++) { const top = new Set(d.map((o) => [o.id, o.draws[k].op]).sort((a, b) => b[1] - a[1]).slice(0, NT).map((x) => x[0]));
    const fix = wan.find((o) => o.town === '東雲2丁目'); if (top.has(fix.id)) hitFix++;
    const rd = wan.slice().sort((a, b) => W[b.town] * (b.draws[k].fW || 1) - W[a.town] * (a.draws[k].fW || 1))[0]; readPick[rd.town] = (readPick[rd.town] || 0) + 1; if (top.has(rd.id)) hitRead++;
    hitRnd += wan.filter((o) => top.has(o.id)).length / wan.length; kSum += kojo.filter((o) => top.has(o.id)).length; wSum += wan.filter((o) => top.has(o.id)).length; }
  const t = fs.readFileSync(txt, 'utf8'); const s3 = JSON.parse(t.match(/^SUMMARY3 (.*)$/m)[1]); const s4 = JSON.parse(t.match(/^SUMMARY4 (.*)$/m)[1]);
  P(`| ${label} | ${s3.kTop} | ${s3.wTop}/${s3.wN} | ${s4.shinRank} | ${(100 * hitFix / K).toFixed(0)}% | ${(100 * hitRead / K).toFixed(0)}%（選んだ所：${Object.entries(readPick).map(([a, b]) => `${a} ${b}`).join('・')}） | ${(100 * hitRnd / K).toFixed(0)}% | ${(kSum / K).toFixed(1)}・${(wSum / K).toFixed(1)} | ${s3.wpass.H1w ? '○' : '×'}・${s3.wpass.H3w ? '○' : '×'} | ${JSON.stringify(s4.perW).replace(/"/g, '').replace(/丁目/g, '')} |`); };
P('# 筋 b：世界ごとに湾岸の働き手（倉庫の稼働）を揺らした組（bvar.js。KO2・seed 6・今の地図）\n');
P('| 組 | 段の比 | 工場の上位30%（平均の順位） | 湾岸 w/7 | 東雲2丁目の順位 | 覚えた規則（いつも東雲2丁目）の当たり | 読む規則（働き手×その世界の稼働が最大の湾岸）の当たり | 湾岸を無作為に選んだ当たり | 1つの世界の上位30%の工場・湾岸の数（平均） | H1w・H3w | 湾岸ごとの世界の数 |'.replace('| 組 | 段の比 |', '| 組と段の比 |'));
P('|---|---|---|---|---|---|---|---|---|---|');
for (const s of ['s214', 's79']) {
  one(`KO2（揺らさない）${s}`, path.join(__dirname, `../stationmap-kojo-draft/out4/X1_KO2_${s}.draws.json`), path.join(__dirname, `../stationmap-kojo-draft/out4/P_KO2_${s}_so6.txt`));
  for (const w of ['0.5', '1.0']) { const f = `${DR}/B_w${w}_${s}.json`; if (fs.existsSync(f)) one(`WVAR ${w}（働き手×${(1 - +w).toFixed(1)}〜${(1 + +w).toFixed(1)}）${s}`, f, path.join(__dirname, `out/B_w${w.split('.')[1]}${w.split('.')[0]}_${s}.txt`)); } }
