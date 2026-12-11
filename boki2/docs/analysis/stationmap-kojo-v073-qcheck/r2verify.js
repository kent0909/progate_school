// r2verify.js（2回目。qverify.js と同じ確かめ方） — r2verify.tsv の40行（抜き取った数）について、
// (1) 設計書のその行にその数の字があるか (2) 当て先のファイルのその行にその語句があるか を確かめ、判定を数える。
// 判定（一致・食い違い）は検査役が当て先を開いて付けたもの。台本は在りかだけを機械で確かめる。
// 使い方：node r2verify.js > qverify.md
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const rows = fs.readFileSync(path.join(__dirname, 'r2verify.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const cache = {};
const lineOf = (f, n) => { if (!cache[f]) cache[f] = require('./qgit.js')(f).split('\n'); return cache[f][n - 1] || ''; };
const out = ['# r2verify（2回目。抜き取った数の当て先の確かめ。`node r2verify.js`）', '', '| 番 | 設計書の行 | 数 | 行に数の字 | 当て先 | 当て先の行に語句 | 判定 |', '|---|---|---|---|---|---|---|'];
let miss = 0, ng = 0, word = 0;
for (const [id, dl, tok, f, sl, phrase, judge] of rows) {
  const d = lineOf('DESIGN-STATIONMAP-KOJO.md', +dl).includes(tok);
  const s = lineOf(f, +sl).includes(phrase);
  if (!d || !s) miss++;
  if (/^食い違い/.test(judge)) ng++;
  if (/言い方|当て先が足りない/.test(judge)) word++;
  out.push(`| ${id} | ${dl} | ${tok} | ${d ? 'ある' : 'ない'} | ${f}:${sl} | ${s ? 'ある' : 'ない'} | ${judge} |`);
}
out.push('');
out.push(`- 抜いた数 ${rows.length}・在りかの確かめで外れ ${miss}・数の食い違い ${ng}・数は合うが言い方か当て先に傷 ${word}`);
console.log(out.join('\n'));
