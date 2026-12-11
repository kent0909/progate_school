// r2short.js — 2回目：検査書の「短くした案」（<!-- 短くした案 ここから --> 〜 ここまで）の字数を、1回目・2回目と同じ物差しで数える。
// 比べる相手：0v74.1（r2read.js と同じ数え方）と、第1便にあたる 0v74.1 の小問（2）（3）の段。使い方：node r2short.js > r2short.md
'use strict';
const readDoc = require('./qgit.js');
const strip = t => t.replace(/^>\s?/, '').replace(/\*\*/g, '').replace(/〔根拠:[^〕]*〕/g, '');
const count = ls => ls.filter(l => l.startsWith('>') && strip(l).trim() !== '').reduce((a, l) => a + [...strip(l).replace(/\s|\|/g, '')].length, 0);
const A = readDoc('audit/STATIONMAP-KOJO-v073-question-check.md').split('\n');
const a = A.findIndex(l => l.includes('<!-- 短くした案 ここから -->')), b = A.findIndex(l => l.includes('<!-- 短くした案 ここまで -->'));
const D = readDoc('DESIGN-STATIONMAP-KOJO.md').split('\n');
const s = D.findIndex(l => l.startsWith('### 0v74.1')), e = D.findIndex((l, i) => i > s && l.startsWith('### 0v74.2'));
const q2 = D.findIndex((l, i) => i > s && l.includes('**小問（2）')), q4 = D.findIndex((l, i) => i > s && l.includes('**小問（4）'));
const short = count(A.slice(a, b)), v74 = count(D.slice(s, e)), first = count(D.slice(q2, q4));
const sep = A.slice(a, b).filter(l => /^> \|/.test(l) && !/^> \|---/.test(l));
console.log(['# r2short（短くした案の字数。`node r2short.js`）',
  `- 短くした案（第2便）：${short} 字・表 ${sep.length - 1} 行×${sep[0].split('|').length - 2} 列`,
  `- 第1便（0v74.1 の小問（2）（3）の段。設計書 ${q2 + 1}〜${q4} 行）：${first} 字`,
  `- 合わせて：${short + first} 字`,
  `- 0v74.1（全部）：${v74} 字。第2便は 0v74.1 の ${(100 * short / v74).toFixed(0)}%、2便の合計は ${(100 * (short + first) / v74).toFixed(0)}%`].join('\n'));
