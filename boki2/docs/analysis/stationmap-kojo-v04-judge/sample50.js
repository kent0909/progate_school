// 版0.4 の数（設計書の 7〜256 行、0v4 の本文）から無作為に選ぶ。種 4242（rng.js）。
// 取り出す数：前後が英字・下線・「v」・「.」でない数（章の番号・ファイル名・置き値の名の中の数を除くため）。章番号の形（0v4.2 など）・「N章」・行番号の形は除く。
const fs = require('fs'), R = require('./rng.js')(4242);
const L = fs.readFileSync(__dirname + '/../../DESIGN-STATIONMAP-KOJO.md', 'utf8').split('\n');
const toks = [];
for (let i = 6; i < 256; i++) { const l = L[i].replace(/`[^`]*`/g, m => ' '.repeat(m.length)).replace(/\[\[[^\]]*\]\]/g, m => ' '.repeat(m.length));
  const re = /(\d+(?:[.,]\d+)?)/g; let m;
  while ((m = re.exec(l))) { const a = l[m.index - 1] || ' ', b = l[m.index + m[0].length] || ' ';
    if (/[A-Za-z_v.\-]/.test(a) || /[A-Za-z_]/.test(b) || /^[章節行]/.test(b) || /^(章|つの段|本目)/.test(l.slice(m.index + m[0].length))) continue;
    toks.push({ line: i + 1, tok: m[0], ctx: l.slice(Math.max(0, m.index - 25), m.index + m[0].length + 20).replace(/\|/g, '¦') }); } }
const idx = new Set(); while (idx.size < 100) idx.add(Math.floor(R() * toks.length));
console.log('数の候補', toks.length);
[...idx].forEach((k, j) => console.log(`${j + 1}\t行${toks[k].line}\t${toks[k].tok}\t…${toks[k].ctx}…`));
