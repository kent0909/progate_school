// table4.md 0章の52対を、自分で out4 と out3（または out4 の別の列）の全文で比べる（SUMMARY4 と「版0.4 の報告」の行を除く）
const fs = require('fs'), path = require('path'); const D = path.join(__dirname, '../stationmap-kojo-draft');
const t = fs.readFileSync(path.join(D, 'out4/table4.md'), 'utf8'); const sec = t.split('## 0.')[1].split('## 1.')[0];
const rows = [...sec.matchAll(/^\| (\S+) \| (\S+) \| (\S+) \|$/gm)].filter(m => m[1] !== 'out4' && !m[1].startsWith('---'));
const rd = p => fs.readFileSync(p, 'utf8').split('\n').filter(l => !l.startsWith('SUMMARY4') && !l.startsWith('版0.4 の報告')).join('\n');
let same = 0, diff = [];
for (const m of rows) { const a = path.join(D, 'out4', m[1] + '.txt'); const b = m[2].startsWith('out3/') ? path.join(D, m[2] + '.txt') : path.join(D, 'out4', m[2] + '.txt');
  if (rd(a) === rd(b)) same++; else diff.push(m[1] + '↔' + m[2]); }
console.log('対', rows.length, '同じ', same, '違う', diff.length, diff.join(' '));
// 2回目：「置き値の上書き」の行と SUMMARY・SUMMARY3 の over の欄も除いて比べる（table4.js 47行の norm と同じ除き方を自分で書いた）
const rd2 = p => rd(p).split('\n').filter(l => !l.startsWith('置き値の上書き')).map(l => { const m = l.match(/^(SUMMARY3?) (.*)$/); if (!m) return l; const o = JSON.parse(m[2]); delete o.over; return m[1] + JSON.stringify(o); }).join('\n');
let s2 = 0, d2 = [];
for (const m of rows) { const a = path.join(D, 'out4', m[1] + '.txt'); const b = m[2].startsWith('out3/') ? path.join(D, m[2] + '.txt') : path.join(D, 'out4', m[2] + '.txt'); if (rd2(a) === rd2(b)) s2++; else d2.push(m[1]); }
console.log('上書きの行と over を除くと：同じ', s2, '違う', d2.length, d2.join(' '));
