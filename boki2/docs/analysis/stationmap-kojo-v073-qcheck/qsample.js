// qsample.js — 問いの下書き（「>」の行）の数の字を全部拾い、決まった種（20261211）の乱数で25個を抜く。
// 使い方：node qsample.js > qsample.md
// 抜いた数の当て先（出力の行）は、検査役が自分で開いて qverify.tsv に書き、qverify.js が語句の在りかを確かめる。
'use strict';
const fs = require('fs');
const path = require('path');
const all = fs.readFileSync(path.join(__dirname, '..', '..', 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const s = all.findIndex(l => l.startsWith('### 0v73.1'));
const e = all.findIndex((l, i) => i > s && l.startsWith('#### 根拠の表'));
const toks = [];
for (let i = s; i < e; i++) {
  if (!all[i].startsWith('>')) continue;
  const t = all[i].replace(/〔根拠:[^〕]*〕/g, '');
  const re = /\d+(?:\.\d+)?\/\d+|\d{1,2}\/\d{1,2}(?=[^0-9])|\d+(?:[.,]\d+)?(?=[^0-9\/]|$)/g; let m;
  while ((m = re.exec(t))) {
    const tok = m[0];
    // 日付（11/17 など）と選択肢の番号・小問の番号は数の主張でないので除く
    if (/^(11|12)\/\d{1,2}$/.test(tok)) continue;
    const before = t.slice(Math.max(0, m.index - 1), m.index);
    // B2・V_C3・m1 などの名の一部の数字は数の主張でないので除く
    if (/[A-Za-z_]/.test(before)) continue;
    if (before === '（' && /^[1-4]$/.test(tok) && t[m.index + 1] === '）') continue;
    if (/^\d$/.test(tok) && t.slice(m.index + 1, m.index + 3) === '回目') continue;
    toks.push({ line: i + 1, tok, ctx: t.slice(Math.max(0, m.index - 24), m.index + tok.length + 10).replace(/\|/g, '｜') });
  }
}
// 決まった種の乱数（mulberry32）
let a = 20261211;
const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const idx = [...toks.keys()];
for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
const pick = idx.slice(0, 25).sort((x, y) => x - y);
console.log('# qsample（問いの下書きの数の抜き取り。`node qsample.js`）');
console.log(`- 数の字（日付・小問の番号を除く）：${toks.length}・抜いた数 ${pick.length}（種 20261211）`);
const byLine = {}; for (const k of pick) byLine[toks[k].line] = (byLine[toks[k].line] || 0) + 1;
console.log(`- 抜いた数の行の散らばり：${Object.entries(byLine).map(([l, c]) => `${l}行×${c}`).join('・')}`);
console.log('| 番 | 行 | 数 | 前後 |');
console.log('|---|---|---|---|');
pick.forEach((k, n) => console.log(`| S${n + 1} | ${toks[k].line} | ${toks[k].tok} | ${toks[k].ctx} |`));
// 2回目の抜き取り：分数（n/6・n/3・n/20・n/5）の数の主張だけから、1回目に抜いていないものを15個（同じ乱数の続き）
const rest = idx.slice(25).filter(k => /\//.test(toks[k].tok));
const pick2 = rest.slice(0, 15).sort((x, y) => x - y);
console.log('');
console.log(`## 2回目（分数だけ。1回目と重ならない。分数の数の字 ${toks.filter(t => /\//.test(t.tok)).length}）`);
console.log('| 番 | 行 | 数 | 前後 |');
console.log('|---|---|---|---|');
pick2.forEach((k, n) => console.log(`| R${n + 1} | ${toks[k].line} | ${toks[k].tok} | ${toks[k].ctx} |`));
