// r2sample.js — 2回目：版0.7.4 の問いの文（0v74.1 の「>」の行）の数の字を拾い、種 20261212 の乱数で抜く。
// 1回目：全部から25個（S）。2回目：道の表の新しい欄（別の見方・線ぎわ・いつも勝つ町）と道 J・「一緒に選べない道」の行から、1回目と重ならない12個（N）。
// 使い方：node r2sample.js > r2sample.md。当て先は検査役が開いて r2verify.tsv に書く。
'use strict';
const all = require('./qgit.js')('DESIGN-STATIONMAP-KOJO.md').split('\n');
const s = all.findIndex(l => l.startsWith('### 0v74.1'));
const e = all.findIndex((l, i) => i > s && l.startsWith('### 0v74.2'));
let head = null;
const toks = [];
for (let i = s; i < e; i++) {
  if (!all[i].startsWith('>')) { continue; }
  const raw = all[i].replace(/^>\s?/, '');
  if (!raw.startsWith('|')) head = null;
  const cells = raw.startsWith('|') ? raw.split('|').slice(1, -1) : [raw];
  if (raw.startsWith('|') && !head) { head = cells.map(c => c.trim()); continue; }
  if (/^\|---/.test(raw)) continue;
  cells.forEach((t, ci) => {
    const re = /\d+(?:\.\d+)?\/\d+|\d+(?:[.,]\d+)?(?=[^0-9\/]|$)/g; let m;
    while ((m = re.exec(t))) {
      const tok = m[0];
      const before = t.slice(Math.max(0, m.index - 1), m.index);
      const after = t.slice(m.index + tok.length, m.index + tok.length + 3);
      if (/^(1[012]|[1-9])\/\d{1,2}$/.test(tok) && /^(11|12|10)\//.test(tok)) continue; // 日付
      if (/^(10|11|12)$/.test(tok) && after.startsWith('/')) continue;
      if (/[A-Za-z_]/.test(before)) continue;                 // B2 などの名
      if (before === '（' && /^[1-4]$/.test(tok) && after[0] === '）') continue; // 小問の番号
      if (/^\d$/.test(tok) && after.startsWith('回目')) continue;
      if (/^\d$/.test(tok) && /^[.．]/.test(after) && ci === 0 && !raw.startsWith('|')) continue; // 「1.」の頭
      if (/丁目/.test(after)) continue;                         // 町名の中の数字
      const col = head ? head[ci] : '地の文';
      toks.push({ line: i + 1, tok, col, row: head ? cells[0].trim().split('.')[0] : '', ctx: t.slice(Math.max(0, m.index - 20), m.index + tok.length + 8).trim() });
    }
  });
}
let a = 20261212;
const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const idx = [...toks.keys()];
for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
const pick = idx.slice(0, 25).sort((x, y) => x - y);
const isNew = t => /別の見方|線ぎわ|いつも勝つ/.test(t.col) || t.row === 'J' || /一緒に選べない道/.test(all[t.line - 1]);
const pick2 = idx.slice(25).filter(k => isNew(toks[k])).slice(0, 12).sort((x, y) => x - y);
const o = ['# r2sample（版0.7.4 の問いの文の数の抜き取り。`node r2sample.js`）',
  `- 数の字（日付・小問の番号・名と町名の中の数字を除く）：${toks.length}。うち新しい欄・道 J・一緒に選べない道：${toks.filter(isNew).length}`,
  '- 種 20261212（mulberry32）。1回目の種 20261211 とは別', '', '## 1回目（全部から25）', '| 番 | 行 | 道 | 欄 | 数 | 前後 |', '|---|---|---|---|---|---|'];
pick.forEach((k, n) => { const t = toks[k]; o.push(`| S${n + 1} | ${t.line} | ${t.row || '—'} | ${t.col.slice(0, 12)} | ${t.tok} | ${t.ctx.replace(/\|/g, '｜')} |`); });
o.push('', '## 2回目（新しい欄・道 J・一緒に選べない道から12。1回目と重ならない）', '| 番 | 行 | 道 | 欄 | 数 | 前後 |', '|---|---|---|---|---|---|');
pick2.forEach((k, n) => { const t = toks[k]; o.push(`| N${n + 1} | ${t.line} | ${t.row || '—'} | ${t.col.slice(0, 12)} | ${t.tok} | ${t.ctx.replace(/\|/g, '｜')} |`); });
console.log(o.join('\n'));
