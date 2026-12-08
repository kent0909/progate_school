// 判定役 v05：設計書 版0.5 の本文（0v5.0〜0v5.6＝21〜337行、体験の検討・論証の表＝371〜410行）に出る数の字を全部拾い、
// 種 20261208 の乱数で順に並べ替えて頭から N 個を出す（文脈つき）。判定は judge-sample.md に1行ずつ手で書く（数え直しは recount.md・loss.md・onlyM.md）。
// 使い方：node sample.js [N=90] [種=20261208] > sample.txt
const fs = require('fs'), path = require('path'); const N = +(process.argv[2] || 90); const rng = require('./rng.js')(+(process.argv[3] || 20261208));
const L = fs.readFileSync(path.join(__dirname, '../../DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const toks = [];
for (let i = 0; i < L.length; i++) { const ln = i + 1; if (!((ln >= 21 && ln <= 337) || (ln >= 371 && ln <= 410))) continue;
  // 案の名（m1）・検査の名（⑪k の k）・章の番号（0v5.5.1）・ファイル名の数は外す
  const s = L[i].replace(/`[^`]*`/g, (m) => ' '.repeat(m.length)).replace(/\[\[[^\]]*\]\]/g, (m) => ' '.repeat(m.length)).replace(/0v\d+(\.\d+)*/g, (m) => ' '.repeat(m.length)).replace(/m\d+/g, (m) => ' '.repeat(m.length)).replace(/(PLAN\.md |PLAN |11\.|決定|訂正|J|V|Q|F|R-F|R-Q)\d+(\.\d+)*/g, (m) => ' '.repeat(m.length));
  for (const m of s.matchAll(/[−-]?\d+(?:[.,]\d+)?/g)) toks.push({ ln, tok: m[0], ctx: s.slice(Math.max(0, m.index - 40), m.index + m[0].length + 25).replace(/\s+/g, ' ') }); }
const idx = toks.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
console.log(`数の字 ${toks.length} 個（21〜337行・371〜410行）。種 ${process.argv[3] || 20261208} で並べ替えた頭の ${N} 個：`);
idx.slice(0, N).forEach((k, r) => console.log(`${r + 1}\t${toks[k].ln}\t${toks[k].tok}\t…${toks[k].ctx}…`));
