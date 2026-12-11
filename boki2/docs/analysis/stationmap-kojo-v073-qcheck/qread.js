// qread.js — 版0.7.3 の問いの下書き（設計書 0v73.1 の「>」の行）の長さ・専門語・形を数える。
// 使い方：node qread.js > qread.md（倉庫のどこからでも）
// 対象は「### 0v73.1」から「#### 根拠の表」までの「>」で始まる行だけ（根拠の表は数えない＝オーナーには出さない前提）。
'use strict';
const fs = require('fs');
const path = require('path');
const DOC = path.join(__dirname, '..', '..', 'DESIGN-STATIONMAP-KOJO.md');
const all = fs.readFileSync(DOC, 'utf8').split('\n');
const s = all.findIndex(l => l.startsWith('### 0v73.1'));
const e = all.findIndex((l, i) => i > s && l.startsWith('#### 根拠の表'));
const Q = [];
for (let i = s; i < e; i++) if (all[i].startsWith('>')) Q.push({ n: i + 1, t: all[i].replace(/^>\s?/, '') });
const out = [];
const p = x => out.push(x);
p('# qread（問いの下書きの長さ・専門語・形。`node qread.js`）');
p(`- 対象：設計書 ${s + 1}〜${e} 行の「>」の行 ${Q.length}（根拠の表 ${e + 1} 行〜は数えない）`);
const nonEmpty = Q.filter(q => q.t.trim() !== '');
const tableRows = Q.filter(q => q.t.startsWith('|') && !/^\|---/.test(q.t));
const sep = Q.filter(q => /^\|---/.test(q.t));
const textLines = nonEmpty.filter(q => !q.t.startsWith('|'));
const strip = t => t.replace(/\*\*/g, '').replace(/〔根拠:[^〕]*〕/g, '');
const chars = q => [...strip(q.t).replace(/\s|\|/g, '')].length;
const sent = q => (strip(q.t).match(/。/g) || []).length;
p(`- 中身のある行 ${nonEmpty.length}（地の文 ${textLines.length}・表の行 ${tableRows.length}〔見出し行を含む〕・区切り行 ${sep.length}）`);
p(`- 字数（空白・「|」・〔根拠:…〕・** を除く）：${nonEmpty.reduce((a, q) => a + chars(q), 0)}`);
p(`- 文の数（「。」の数）：${nonEmpty.reduce((a, q) => a + sent(q), 0)}（地の文 ${textLines.reduce((a, q) => a + sent(q), 0)}・表の升 ${tableRows.reduce((a, q) => a + sent(q), 0)}）`);
p(`- 〔根拠:…〕の札が本文に残る行：${nonEmpty.filter(q => /〔根拠:/.test(q.t)).length}`);
// 表ごとの形
p('');
p('## 1 表の形（列の数・行の数・いちばん長い升）');
let cur = null; const tables = [];
for (const q of Q) {
  if (q.t.startsWith('|')) { if (!cur) { cur = { start: q.n, rows: [] }; tables.push(cur); } if (!/^\|---/.test(q.t)) cur.rows.push(q); }
  else cur = null;
}
for (const t of tables) {
  const head = t.rows[0].t.split('|').slice(1, -1).map(x => x.trim());
  const body = t.rows.slice(1);
  let maxC = 0, maxAt = '';
  for (const r of body) {
    const cells = r.t.split('|').slice(1, -1).map(x => x.trim());
    cells.forEach((c, j) => { const L = [...strip(c)].length; if (L > maxC) { maxC = L; maxAt = `${cells[0]}／${head[j]}`; } });
  }
  const tot = body.reduce((a, r) => a + chars(r), 0);
  p(`- ${t.start} 行の表：列 ${head.length}（${head.join('・')}）・行 ${body.length}・字数 ${tot}・いちばん長い升 ${maxC} 字（${maxAt}）`);
}
// 道の表：行ごとの字数と文の数
p('');
p('## 2 道の表の行ごとの字数と文の数（良い面・悪い面）');
p('| 道 | 行の字数 | 良い面 字数 | 良い面 文 | 悪い面 字数 | 悪い面 文 | 悪い面÷良い面（字） |');
p('|---|---|---|---|---|---|---|');
const roadT = tables.find(t => t.rows[0].t.includes('| 道 |'));
const H = roadT.rows[0].t.split('|').slice(1, -1).map(x => x.trim());
const iG = H.indexOf('良い面'), iB = H.findIndex(h => h.startsWith('悪い面'));
for (const r of roadT.rows.slice(1)) {
  const c = r.t.split('|').slice(1, -1).map(x => x.trim());
  const g = [...strip(c[iG])].length, b = [...strip(c[iB])].length;
  const gs = (c[iG].match(/。/g) || []).length, bs = (c[iB].match(/。/g) || []).length;
  p(`| ${c[0].split('.')[0]} | ${chars(r)} | ${g} | ${gs} | ${b} | ${bs} | ${(b / g).toFixed(2)} |`);
}
// 専門語の一覧（オーナーが読まない語）。語ごとに出る行を数える。
p('');
p('## 3 専門語・記号の一覧（説明なしで出るか）');
p('- 「説明あり」＝同じ語を下書きのそれより前の行か同じ行で、ふつうの言葉で言い換えている所がある（書き手の言い換えの位置を下に書く）。判定は検査役が読んで付けた（台本は出る行を数えるだけ）。');
const J = [
  ['T（並べ方の記号）', /(^|[^A-Za-z_])T(?![A-Za-z_])/g],
  ['A（並べ方の記号）', /(^|[^A-Za-z_\.])A(?=[ 　・と\/0-9]|$|の|で|を|が|だけ|）)/g],
  ['I（束の並べ方の記号）', /(^|[^A-Za-z_\.])I(?=[ 　・と\/0-9]|$|の|で|を|が|だけ|）)/g],
  ['「n/6」「n/3」「n/20」「n/5」の分数', /\d+\/(6|3|20|5)(?![0-9])/g],
  ['2.14（段の比の値）', /2\.14/g],
  ['7.9（段の比の値）', /7\.9/g],
  ['seed', /seed/g],
  ['K0', /K0/g],
  ['V_C3 などの組の名', /V_[A-Z0-9]+/g],
  ['m1・m2・m8 などの仕組みの名', /\bm[0-9]\b|（m[0-9]）/g],
  ['B2・H などの道の記号（表の外の地の文）', /(^|[^A-Za-z_])(B2|H)(?![A-Za-z_0-9])/g],
  ['「置き方」', /置き方/g],
  ['「読み方」「読み」', /読み/g],
  ['「押し出し」', /押し出し/g],
  ['「世界」', /世界/g],
  ['「線」（線ちょうど・勝ちすぎの線など）', /線/g],
  ['「工夫」（打ち手）', /工夫/g],
  ['「直した地図」「駅を直した地図」', /直した地図/g],
  ['「いまの地図」', /いまの地図/g],
  ['「設定」（32の設定）', /設定/g],
  ['「束」', /束/g],
  ['「効き目の強さ 0.6」などの置き値', /0\.6|1\.13|0\.30/g],
  ['「相場の値段」', /相場の値段/g],
  ['「暦」「客の種類」「人の集まり方」', /暦|客の種類|人の集まり方/g],
];
p('| 語・記号 | 出る行の数 | 出る回数 | 最初に出る行 |');
p('|---|---|---|---|');
for (const [name, re] of J) {
  let lines = 0, cnt = 0, first = '';
  for (const q of nonEmpty) {
    const isTable = q.t.startsWith('|');
    if (name.startsWith('B2・H') && isTable) continue;
    const m = strip(q.t).match(re);
    if (m) { lines++; cnt += m.length; if (!first) first = q.n; }
  }
  p(`| ${name} | ${lines} | ${cnt} | ${first || '—'} |`);
}
// 選ぶ形：問いの数・選択肢の数
p('');
p('## 4 選ぶ形');
const asks = nonEmpty.filter(q => /\*\*問い\*\*|\*\*小問/.test(q.t));
for (const a of asks) p(`- ${a.n} 行：${strip(a.t).slice(0, 80)}`);
const roadRows = roadT.rows.slice(1).length;
p(`- 道の選択肢 ${roadRows}（いくつ選んでもよい）。小問の表の選択肢：${tables.filter(t => t !== roadT).map(t => t.rows.length - 1).join('・')}`);
p(`- 「選べない組み合わせ」「前提になる小問」を書いた地の文：${nonEmpty.filter(q => /組み合わせ|組むと|前提|先に/.test(strip(q.t)) && !q.t.startsWith('|')).map(q => q.n).join('・') || 'なし'}`);
// 道と小問の関係を書いた所
const rel = nonEmpty.filter(q => /小問[0-9（(]|小問（/.test(strip(q.t)));
p(`- 道の表の中で小問を指す升のある行：${rel.filter(q => q.t.startsWith('|')).map(q => q.n).join('・')}`);
console.log(out.join('\n'));
// 5 これまでの問いの長さ（OWNER-WORDS.md に控えた、選択肢で答えてもらった問い）との比べ
const OW = fs.readFileSync(path.join(__dirname, '..', '..', 'OWNER-WORDS.md'), 'utf8').split('\n');
const owLen = (a, b) => OW.slice(a - 1, b).reduce((x, l) => x + [...l.replace(/\s/g, '')].length, 0);
const rows5 = [['11/17 の4つの問い（163〜167行）', 163, 167], ['11/25 の2つの問い（168〜171行）', 168, 171], ['11/25（2回目）の問い（172〜175行。司令塔の読みの行を含む）', 172, 175], ['12/4 の問い（176〜178行）', 176, 178]];
const o5 = ['', '## 5 これまでの問い（OWNER-WORDS.md の控え。答えと注を含む）との字数の比べ', '| 問い | 字数 |', '|---|---|'];
for (const [n, a, b] of rows5) o5.push(`| ${n} | ${owLen(a, b)} |`);
o5.push(`| 版0.7.3 の下書き（上の1の字数） | ${nonEmpty.reduce((a, q) => a + chars(q), 0)} |`);
console.log(o5.join('\n'));
