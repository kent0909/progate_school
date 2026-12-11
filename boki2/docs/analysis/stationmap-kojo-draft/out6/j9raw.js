// 判定 J9：丸めた H2m（人通りの順）がちょうど85の列の、丸める前の値を SUMMARY6 の mDetail から数え直す（allk5.js 340〜352行と同じ数え方。利益は万円に丸めた値で並べるので、同じ値の並びは台本と違いうる）。12/9、出力を見たあとに足した（PLAN-after 12.C）
// 使い方：node out6/j9raw.js > out6/j9raw.txt
const fs = require('fs'); const path = require('path');
const cols = fs.readFileSync(path.join(__dirname, 'table6.md'), 'utf8').split('## 8.')[1].split('\n').filter((l) => /^- [A-Z]/.test(l)).map((l) => l.match(/^- (\S+) (s\d+)_(\d+)/)).filter(Boolean);
for (const [, g, s, so] of cols) {
  const t = fs.readFileSync(path.join(__dirname, `${g}_${s}_so${so}.txt`), 'utf8');
  const s6 = JSON.parse(t.split('\n').find((l) => l.startsWith('SUMMARY6 ')).slice(9)); const s5 = JSON.parse(t.split('\n').find((l) => l.startsWith('SUMMARY5 ')).slice(9));
  const md = s6.mDetail; const K = md[0].w.length; let num = 0, den = 0;
  for (let k = 0; k < K; k++) { const wm = md.map((m) => ({ m, top: m.w[k][0], op: m.w[k][4] })).sort((a, b) => b.op - a.op);
    den += wm.slice(0, 2).filter((x) => x.top).length; num += wm.slice().sort((a, b) => b.m.F - a.m.F).slice(0, 2).filter((x) => x.top).length; }
  console.log(`${g} ${s} seed ${so}：人通り順 ${num}/${den} = ${(100 * num / den).toFixed(2)}%（台本の丸めた値 ${s5.H2m.F}%）→ 丸める前の値で比べると ${100 * num / den < 85 ? '○（85未満）' : '×（85以上）'}`);
}
