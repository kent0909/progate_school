// 論証の検査役（版0.4 の検査）：筋 a。夜勤の強さ n を 0.25〜0.5 で刻んだときの、工場の上位30%の数と暗記の強さ（seed 6）。
// n 0.25・0.375 は out4 の S_、0.5 は out4 の P_KO2_*_so6、0.30・0.35・0.40・0.45 はこの検査役の out/A_。壊れは同じ段の比・seed 6 の K0（out4 の P_K0_*_so6）の passB と対で。
// 使い方：node sumA.js > sumA.md
const fs = require('fs'), path = require('path');
const D4 = path.join(__dirname, '../stationmap-kojo-draft/out4'), DA = path.join(__dirname, 'out');
const rd = (f) => { if (!fs.existsSync(f)) return null; const t = fs.readFileSync(f, 'utf8'); const g = (k) => { const m = t.match(new RegExp('^' + k + ' (.*)$', 'm')); return m ? JSON.parse(m[1]) : null; }; return { S: g('SUMMARY'), S3: g('SUMMARY3'), S4: g('SUMMARY4') }; };
const SP = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const fileOf = (n, s) => ({ '0.25': `${D4}/S_n25_${s}.txt`, '0.375': `${D4}/S_n375_${s}.txt`, '0.5': `${D4}/P_KO2_${s}_so6.txt` }[n] || `${DA}/A_n${n.slice(2).padEnd(2, '0')}_${s}.txt`);
const P = console.log;
P('# 筋 a：夜勤の強さ n を刻んだとき（KO2 の n だけを変える、seed 6、今の地図。sumA.js）\n');
P('| 段の比 | n | 工場の上位30% | 湾岸 w/7 | ⑪k（≧3） | H1w（w≦3） | H3w | 東雲2丁目の順位 | 東雲2丁目の当たり（12の世界） | 湾岸を無作為に選んだ当たり | 東雲2丁目の利益と上位30%の線（万） | 2番目の湾岸の当たり（世界の数） | K0 と対で壊れた検査（⑫a のほか） |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const s of ['s214', 's45', 's65', 's79']) { const k0 = rd(`${D4}/P_K0_${s}_so6.txt`);
  for (const n of ['0.25', '0.30', '0.35', '0.375', '0.40', '0.45', '0.5']) { const r = rd(fileOf(n, s)); if (!r || !r.S3) { P(`| ${SP[s]} | ${n} | （まだ） |`); continue; }
    const br = Object.entries(r.S3.passB || r.S.kojo.passB).filter(([k, v]) => k !== '⑫a' && k0.S.kojo.passB[k] && !v).map(([k]) => k);
    const sh = r.S3.wSites.find((x) => x.town === '東雲2丁目'); const per = Object.entries(r.S4.perW).filter(([k]) => k !== '東雲2丁目').sort((a, b) => b[1] - a[1])[0];
    P(`| ${SP[s]} | ${n} | ${r.S3.kTop} | ${r.S3.wTop}/${r.S3.wN} | ${r.S3.kTop >= 3 ? '○' : '×'} | ${r.S3.wpass.H1w ? '○' : '×'} | ${r.S3.wpass.H3w ? '○' : '×'} | ${r.S4.shinRank} | ${r.S4.hitTopW}% | ${r.S3.hitW}% | ${sh.op}・${r.S3.topLine} | ${per[0]} ${per[1]}/12 | ${br.length ? br.join('・') : 'なし'} |`); } }
