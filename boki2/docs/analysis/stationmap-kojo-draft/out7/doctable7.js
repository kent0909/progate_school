// 設計書 0v7.5 の「候補の比べの表」を table7.md の 11章（1候補1行）と 3章（18の数え方のうち通る数）から作る。
// 出力を見たあとに足した台本（PLAN-after 13.C）。数は table7.md から写すだけで、新しく数えない。
// 使い方：node out7/doctable7.js > out7/doctable7.md（draft の下で）
const fs = require('fs'); const path = require('path');
const T = fs.readFileSync(path.join(__dirname, 'table7.md'), 'utf8').split('\n');
const sec = (n) => { const i = T.findIndex((l) => l.startsWith(`## ${n}.`)); let j = i + 1; while (j < T.length && !T[j].startsWith('## ')) j++; return T.slice(i, j); };
const rows = (ls) => ls.filter((l) => /^\| /.test(l) && !/^\| 組 |^\| 候補 /.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const c18 = {}; for (const r of rows(sec(3))) c18[r[0]] = r[1];
const c18b = {}; for (const r of rows(sec(12))) c18b[r[0]] = r[2];
const g = (n) => (c18[n] === undefined ? '—' : c18[n]);
const out = [];
out.push('| 候補 | 元の地図・較正の形：T上位｜T黒字｜A上位｜A黒字 | 元・固定の形：同じ | 直した地図・較正の形：同じ | 直した・固定の形：同じ | B（束）上位：4形 | 通る／18（元較正・元固定・直較正・直固定） | ⑪5 を外すと（元較正） | 暗記 M−基準（元・較正、2.14・4.5・6.5・7.9） | 押し出し T | いちばん減る属性 | 資料 |');
out.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows(sec(11))) {
  const n = r[0];
  let data = r[9];
  if (n === 'KO2') data = '基準。湾岸の夜勤の強さ n 0.5 も資料がない（工場の町の値も住宅地の値も置き値）';
  const cnt = `${g(n)}・${g('F_' + n)}・${g('T_' + n)}・${g('F_T_' + n)}`;
  out.push(`| ${n} | ${r.slice(1, 6).join(' | ')} | ${cnt} | ${c18b[n] === undefined ? '—' : c18b[n]} | ${r[6]} | ${r[7]} | ${r[8]} | ${data} |`);
}
console.log(out.join('\n'));
