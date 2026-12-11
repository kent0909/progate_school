// 設計書 版0.6 の「通る組を1行ずつ」の表を table6.md の2章と3章から機械で作る（手で写さない）。12/9、出力を見たあとに足した（PLAN-after 12.C）。
// 使い方：node out6/pass6.js > out6/pass6.md
const fs = require('fs'); const path = require('path');
const T = fs.readFileSync(path.join(__dirname, 'table6.md'), 'utf8').split('\n');
const sec = (n) => { const i = T.findIndex((l) => l.startsWith(`## ${n}.`)); const j = T.findIndex((l, k) => k > i && /^## \d/.test(l)); return T.slice(i, j < 0 ? undefined : j).filter((l) => /^\| [A-Z]/.test(l) && !/^\| 組 /.test(l)).map((l) => l.split('|').map((s) => s.trim())); };
const s2 = new Map(sec(2).map((c) => [c[1] + '|' + c[2] + '|' + c[3], c]));
const s3 = sec(3);
const out = ['| 組 | 形 | 地図 | 4本の○（⑪k・⑪m・H1m・H2m、20列のうち） | ⑬：書き手のまま | 余白2 | ⑬\' | 強さの値に資料があるか | 暗記(i) 2.14・4.5・6.5・7.9 | 無作為 | 押し出し（中央・最小〜最大） |', '|---|---|---|---|---|---|---|---|---|---|---|'];
const ARR = { };
for (const c of s3) {
  const k2 = [...s2.keys()].find((k) => k.startsWith(c[1] + '|' + c[2] + '|')); const r = s2.get(k2);
  const src = /資料なし|取れなかった|結んでいない/.test(c[6]) ? 'なし（' + c[6].replace(/\s+/g, ' ') + '）' : 'あり（' + c[6] + '）';
  out.push(`| ${c[1]} | ${c[2]} | ${r ? r[3] : '—'} | ${r ? [r[5], r[6], r[7], r[8]].join('・') : '—'} | ${c[3]} | ${c[4]} | ${c[5]} | ${src} | ${c[7]} | ${c[8]} | ${c[9]} |`);
}
out.push('', `行 ${s3.length}（table6.md 3章の行の全部）`);
console.log(out.join('\n'));
