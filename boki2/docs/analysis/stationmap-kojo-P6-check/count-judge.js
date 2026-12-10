// count-judge.js — 検査書 audit/STATIONMAP-KOJO-P6-decisions-reasoning.md の「決定ごとの表」の判定を数える。
// 表の行（| ㉘ | … のように丸数字で始まる行）の2列目を読む。13行あるか・判定の内訳を出す。
// 使い方：node count-judge.js
'use strict';
const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', '..', 'audit', 'STATIONMAP-KOJO-P6-decisions-reasoning.md'), 'utf8');
const sec = s.split('## 論証の表')[1].split('\n## ')[0];
const rows = sec.split('\n').filter(l => /^\| [㉘-㉟㊱-㊵] \|/.test(l));
const c = {};
for (const r of rows) { const j = r.split('|')[2].trim().replace(/\*/g, ''); c[j] = (c[j] || 0) + 1; }
console.log(`行 ${rows.length}`);
for (const [k, v] of Object.entries(c)) console.log(`- ${k}：${v}`);
console.log(`- 決定：${rows.map(r => r.split('|')[1].trim()).join('・')}`);
