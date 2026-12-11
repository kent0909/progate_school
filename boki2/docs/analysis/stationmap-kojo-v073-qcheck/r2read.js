// r2read.js — 2回目：版0.7.4 の問いの文（設計書 0v74.1 の「>」の行）の長さ・硬い語・形を数える。
// 使い方：node r2read.js > r2read.md（QREV=コミット で、そのコミットの設計書を読む）
// 物差しは1回目の qread.js と同じ（字数は空白・「|」・〔根拠〕・** を除く。文は「。」の数）。
'use strict';
const all = require('./qgit.js')('DESIGN-STATIONMAP-KOJO.md').split('\n');
const s = all.findIndex(l => l.startsWith('### 0v74.1'));
const e = all.findIndex((l, i) => i > s && l.startsWith('### 0v74.2'));
const Q = [];
for (let i = s; i < e; i++) if (all[i].startsWith('>')) Q.push({ n: i + 1, t: all[i].replace(/^>\s?/, '') });
const out = []; const p = x => out.push(x);
const strip = t => t.replace(/\*\*/g, '').replace(/〔根拠:[^〕]*〕/g, '');
const chars = q => [...strip(q.t).replace(/\s|\|/g, '')].length;
const sent = t => (strip(t).match(/。/g) || []).length;
const nonEmpty = Q.filter(q => q.t.trim() !== '');
const tableRows = Q.filter(q => q.t.startsWith('|') && !/^\|---/.test(q.t));
const sep = Q.filter(q => /^\|---/.test(q.t));
const textLines = nonEmpty.filter(q => !q.t.startsWith('|'));
p('# r2read（版0.7.4 の問いの文の長さ・硬い語・形。`node r2read.js`）');
p(`- 対象：設計書 ${s + 1}〜${e} 行の「>」の行 ${Q.length}`);
p(`- 中身のある行 ${nonEmpty.length}（地の文 ${textLines.length}・表の行 ${tableRows.length}〔見出し行を含む〕・区切り行 ${sep.length}）`);
const tot = nonEmpty.reduce((a, q) => a + chars(q), 0);
p(`- 字数（1回目と同じ物差し）：${tot}（1回目の版0.7.3 は 6388）`);
p(`- 文の数：${nonEmpty.reduce((a, q) => a + sent(q.t), 0)}（地の文 ${textLines.reduce((a, q) => a + sent(q.t), 0)}・表の升 ${tableRows.reduce((a, q) => a + sent(q.t), 0)}）`);
p(`- 地の文のうち、表より前（問い・いま分かっていること）の字数：${textLines.filter(q => q.n < (tableRows[0] || { n: 1e9 }).n).reduce((a, q) => a + chars(q), 0)}`);
// 表
let cur = null; const tables = [];
for (const q of Q) {
  if (q.t.startsWith('|')) { if (!cur) { cur = { start: q.n, rows: [] }; tables.push(cur); } if (!/^\|---/.test(q.t)) cur.rows.push(q); }
  else cur = null;
}
p(''); p('## 1 表の形');
for (const t of tables) {
  const head = t.rows[0].t.split('|').slice(1, -1).map(x => x.trim());
  const body = t.rows.slice(1);
  let maxC = 0, maxAt = '';
  for (const r of body) { const c = r.t.split('|').slice(1, -1).map(x => x.trim()); c.forEach((x, j) => { const L = [...strip(x)].length; if (L > maxC) { maxC = L; maxAt = `${c[0]}／${head[j]}`; } }); }
  p(`- ${t.start} 行の表：列 ${head.length}・行 ${body.length}・字数 ${body.reduce((a, r) => a + chars(r), 0)}・いちばん長い升 ${maxC} 字（${maxAt}）`);
}
// 道の表：列ごとの字数と、行ごとの字数
const roadT = tables.find(t => t.rows[0].t.includes('| 道 |'));
const H = roadT.rows[0].t.split('|').slice(1, -1).map(x => x.trim());
p(''); p('## 2 道の表の列ごとの字数（全部の道の合計）');
p('| 列 | 字数 | 文 |'); p('|---|---|---|');
H.forEach((h, j) => { let c = 0, n = 0; for (const r of roadT.rows.slice(1)) { const x = r.t.split('|').slice(1, -1)[j].trim(); c += [...strip(x)].length; n += sent(x); } p(`| ${h} | ${c} | ${n} |`); });
p(''); p('## 3 道の表の行ごとの字数（良い面・悪い面・線ぎわ）');
p('| 道 | 行の字数 | 良い面 | 悪い面 | 悪÷良 | 線ぎわの欄 | 別の見方の欄 |'); p('|---|---|---|---|---|---|---|');
const iG = H.indexOf('良い面'), iB = H.findIndex(h => h.startsWith('悪い面')), iE = H.indexOf('線ぎわ'), iV = H.findIndex(h => h.startsWith('別の見方'));
for (const r of roadT.rows.slice(1)) {
  const c = r.t.split('|').slice(1, -1).map(x => x.trim());
  const L = x => [...strip(x)].length;
  p(`| ${c[0].split('.')[0]} | ${chars(r)} | ${L(c[iG])} | ${L(c[iB])} | ${(L(c[iB]) / L(c[iG])).toFixed(2)} | ${c[iE]} | ${c[iV]} |`);
}
// 硬い語：直し役の10語の外も。語ごとに、出る行・回数・最初の行、その行より前に言い換えがあるか（検査役が読んで付ける）
p(''); p('## 4 硬い語・記号（直し役の10語の外も）');
const J = [
  ['n/6・n/3・n/5 の分数', /\d+\/(6|3|5)(?![0-9])/g],
  ['「20回のうち」「20回の試し」', /20回/g],
  ['「5回の試し」「5回のうち」', /5回/g],
  ['「試し」', /試し/g],
  ['「線」（線ぎわを含む）', /線/g],
  ['「線ぎわ」', /線ぎわ/g],
  ['「置き方」', /置き方/g],
  ['「工夫なし」「工夫あり」', /工夫(なし|あり)/g],
  ['「別の見方」「別の検査役」', /別の(見方|検査役)/g],
  ['「地図のほかの決まり」', /地図のほかの決まり/g],
  ['「強さを合わせ直す」', /強さを合わせ直す/g],
  ['「直した地図」', /直した地図/g],
  ['「いまの地図」', /いまの地図/g],
  ['「上から3割」', /上から3割/g],
  ['「約2倍」「約8倍」', /約[28]倍/g],
  ['「32通り」「22の置き方」「40通り」', /32通り|22の置き方|40通り/g],
  ['「項」（新しい項）', /新しい項/g],
  ['「相場の値段」', /相場の値段/g],
  ['「暦」「客の種類」「人の集まり方」', /暦|客の種類|人の集まり方/g],
  ['「置いた数」', /置いた数/g],
  ['「寄せる」「寄せ方」', /寄せ/g],
  ['「数え直す」「住宅地の数」「工場の数」', /住宅地の数|工場の数|住宅地の値|工場の値/g],
  ['「束」', /束/g],
  ['「正式な測定」', /正式な測定/g],
  ['「工場の町18か所」と「25か所」相当（工場の町の数）', /18か所|12か所を直して13か所/g],
  ['道の記号（B〜I・B2 を地の文で）', /(^|[^A-Za-z_])(B2|B〜I|[A-J])(?![A-Za-z_0-9])/g],
];
p('| 語 | 出る行 | 回数 | 最初の行 |'); p('|---|---|---|---|');
for (const [name, re] of J) {
  let lines = 0, cnt = 0, first = '';
  for (const q of nonEmpty) { const m = strip(q.t).match(re); if (m) { lines++; cnt += m.length; if (!first) first = q.n; } }
  p(`| ${name} | ${lines} | ${cnt} | ${first || '—'} |`);
}
// 直し役の10語（idx74 の6）を自分の式で数え直す
p(''); p('## 5 直し役の10語を自分の式で数え直す');
const T10 = [['seed', /seed/g], ['K0', /K0/g], ['V_C3 など組の名', /V_[A-Z0-9]/g], ['m1/m2', /m[0-9]/g], ['/20', /\/20/g], ['2.14', /2\.14/g], ['世界', /世界/g], ['判定役', /判定役/g], ['32の設定', /32の設定/g], ['T・A・I の並べ方の記号（「T 6/6」の形。道の名の「道 I」「B〜I」は数えない）', /(^|[^A-Za-z_〜])[TAI][ 　]?[0-9]+\/[0-9]/g]];
for (const [n, re] of T10) p(`- ${n}：${nonEmpty.filter(q => re.test(strip(q.t)) && (re.lastIndex = 0, true)).length} 行`);
console.log(out.join('\n'));
