// idx75.js — 版0.7.5 の 0v75 章（第2便）の確かめ（直し役の台本）。使い方：node idx75.js
// 1. 〈略名:行「語句」〉の語句が、その出力・原文の行にあるか（「|」と「｜」は同じに読む）
// 2. 数の当て先：第2便（0v75.1 の「>」の行）の数の字が、当て先の表（0v75.2）でその行の頭に当てた引用の中にあるか。
//    「N回のうちM回」は本文・引用とも「M/N」に読みかえる。日付（10/24・11/17・11/25・12/4）・「（2回目）」・小問の番号・
//    行頭の番号（「1.」）・英字と数字の混ざった名（B2・C1 など）は数えない。「6・0」は 6 と 0 に分けて数える
// 3. 当て先の表に行の頭がない「>」の行（数のある行）が0か
// 4. 誘導の語（第2便）と札の語（0v75 章全体）
// 5. 第2便の字数（空白・「|」・** を除く。検査役の r2read と同じ物差し）と行の数。目安 2,000 字前後
// 6. 説明なしの専門語：直し役の10語が0か。検査役の硬い語26種（r2read.js の式）を数え、出る語には「語の説明」の表の行があり、
//    その説明の行が、語が最初に出る行と同じか前にあるか
// 7. 道の表：全部の道に良い面と悪い面があり空でないか。数のある道の全部に「ぎりぎり：」があるか
// 8. 既定：主の問い・小問（1）・小問（4）に「お答えがない場合」があるか。ぶつかりの欄に「小問2・3のお答えによる」が残っていないか。
//    広い読みで当たる道（B・B2・D・E・H）の全部に、常連を工場のままにした形の数か「数はありません」があるか
// 9. 0v74.1 の見出しの〔→0v75〕・「## 0v75」の数・「一緒に選べない道」の行
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const FILES = {
  F75: path.join(__dirname, 'facts75.md'), F74: path.join(D, 'analysis', 'stationmap-kojo-v074', 'facts74.md'), F73: path.join(D, 'analysis', 'stationmap-kojo-v073', 'facts73.md'),
  F72: path.join(D, 'analysis', 'stationmap-kojo-v072', 'facts72.md'), F71: path.join(D, 'analysis', 'stationmap-kojo-v071', 'facts71.md'),
  DEC: path.join(D, 'analysis', 'stationmap-kojo-v072', 'decisions-P6.md'), QC: path.join(D, 'audit', 'STATIONMAP-KOJO-v073-question-check.md'),
  OW: path.join(D, 'OWNER-WORDS.md'), PL: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN.md'),
  SF: path.join(D, 'analysis', 'stationmap-kojo-draft', 'out7', 'stfix7.md'), BIZ: path.join(D, 'BIZ-RAMENCOUNT23.md'),
};
const norm = s => s.replace(/\*\*/g, '').replace(/\\\|/g, '|').replace(/\s*[|｜]\s*/g, '｜').replace(/^｜|｜$/g, '');
const cache = {}; const lines = k => (cache[k] = cache[k] || fs.readFileSync(FILES[k], 'utf8').split('\n'));
const doc = fs.readFileSync(path.join(D, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const p = s => console.log(s);
const find = (re, from = 0) => doc.findIndex((l, k) => k >= from && re.test(l));
const a = find(/^## 0v75\. /), b = find(/^\*\*版0\.7\.4（/);
const s1 = find(/^### 0v75\.1 /, a), s2 = find(/^### 0v75\.2 /, a), s5 = find(/^### 0v75\.5 /, a), s6 = find(/^### 0v75\.6 /, a);
p('# idx75（0v75 章の確かめ。`node idx75.js`）');
p(`- 0v75 章：設計書 ${a + 1}〜${b} 行・「## 0v75」で始まる行 ${doc.filter(l => /^## 0v75/.test(l)).length}`);
// 1
const cites = []; const bad = [];
for (let i = a; i < b; i++) { if (i > s5 && i < s6) continue; for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) cites.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] }); }
for (const c of cites) {
  if (!FILES[c.f]) { bad.push(`${c.at}行：略名 ${c.f} がない`); continue; }
  const ln = lines(c.f)[c.n - 1];
  if (ln === undefined || !norm(ln).includes(norm(c.q))) bad.push(`${c.at}行：${c.f}:${c.n} に「${c.q}」がない`);
}
p(`- 1 引用：${cites.length}・行に語句がない ${bad.length}`); for (const x of bad) p(`  - ✗ ${x}`);
// 付録の表
const tblAfter = re => { const h = find(re, s2); const rows = []; for (let k = h + 3; k < doc.length && /^\|/.test(doc[k]); k++) rows.push(doc[k]); return rows; };
const splitRow = l => l.replace(/\\\|/g, '\u0001').replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(x => x.trim().replace(/\u0001/g, '|'));
const map = tblAfter(/^#### 当て先の表/).map(splitRow).map(([k, v]) => [k, [...v.matchAll(/〈[A-Za-z0-9]+:\d+「(.*?)」〉/g)].map(x => x[1]).join(' ／ ')]);
const expl = tblAfter(/^#### 語の説明/).map(splitRow);
p(`- 付録：当て先の表の行 ${map.length}・語の説明の行 ${expl.length}`);
const out = []; for (let i = s1 + 1; i < s2; i++) if (/^>/.test(doc[i])) out.push([i, doc[i].replace(/^>\s?/, '')]);
const keyOf = t => { const m = map.filter(([k]) => t.startsWith(k)).sort((x, y) => y[0].length - x[0].length)[0]; return m; };
// 2・3
const frac = x => x.replace(/(\d+)回のうち\s*(\d+)回/g, '$2/$1');
const strip = t => frac(t).replace(/^\d+\. /, '').replace(/11\/25（2回目）/g, '').replace(/(?:10|11|12)\/\d{1,2}/g, '').replace(/小問（[1-4]）/g, '').replace(/[A-Za-z][A-Za-z0-9_']*\d[A-Za-z0-9_']*/g, '').replace(/（[1-4]）/g, '');
const has0 = (q, t) => new RegExp(`(?<![\\d./])${t.replace('.', '\\.')}(?![\\d]|/\\d|\\.\\d)`).test(q);
// 「M/N」は、引用に「M/N」があるか、「（N回のうち）」と M の両方があれば当たりとする
const has = (q, t) => has0(q, t) || (/^\d+\/\d+$/.test(t) && q.includes(`（${t.split('/')[1]}回のうち）`) && has0(q, t.split('/')[0]));
let nNum = 0; const miss = []; const nokey = [];
for (const [i, t] of out) {
  if (/^\|\s*(道|---)/.test(t)) continue;
  const toks = strip(t).match(/\d+(?:\.\d+)?(?:\/\d+)?/g) || [];
  const m = keyOf(t);
  if (!m) { if (toks.length) nokey.push(`${i + 1}行`); continue; }
  const q = frac(m[1]);
  for (const tok of toks) { nNum++; if (!has(q, tok)) miss.push(`${i + 1}行：「${tok}」（${m[0]}）`); }
}
p(`- 2 第2便の数の字 ${nNum}・当て先がない ${miss.length}`); for (const x of miss) p(`  - ✗ ${x}`);
p(`- 3 当て先の表に行の頭がない数のある行：${nokey.length}${nokey.length ? '（' + nokey.join('・') + '）' : ''}`);
// 4
const ban = /主の合格|推し|勧め|第一の候補/;
p(`- 4 札の語（主の合格・推し・勧め・第一の候補）のある行（0v75 章）：${doc.slice(a, b).filter(l => ban.test(l)).length}`);
const lead = /おすすめ|推奨|有望|唯一|ぜひ|べき|一番よい|いちばんよい|最善|安心|確実に|残念|不利|有利/;
p(`- 4 第2便の誘導の語のある行：${out.filter(([, t]) => lead.test(t)).length}`);
// 5
const sx = t => t.replace(/\*\*/g, '');
const ne = out.filter(([, t]) => t.trim() !== '');
const chars = ne.reduce((s, [, t]) => s + [...sx(t).replace(/\s|\|/g, '')].length, 0);
p(`- 5 第2便の字数：${chars}（中身のある行 ${ne.length}。目安 2,000 字前後。検査役の案は 2,006 字）`);
// 6
const terms = { seed: /seed/i, K0: /K0/, V_C3: /V_C\d/, 'm1/m2': /\bm[12]r?\b/, '/20': /\/20(?!\d)/, '2.14': /2\.14/, '世界': /世界/, '判定役': /判定役/, '32の設定': /32の設定/, '束': /束/ };
const r10 = Object.entries(terms).map(([k, re]) => [k, ne.filter(([, t]) => re.test(t)).length]);
p(`- 6 直し役の10語（と「束」）のある行：${r10.map(([k, n]) => `${k} ${n}`).join('・')}（計 ${r10.reduce((s, [, n]) => s + n, 0)}）`);
const J = [
  ['n/6・n/3・n/5 の分数', /\d+\/(6|3|5)(?![0-9])/g], ['「20回」', /20回/g], ['「5回」', /5回/g], ['「試し」', /試し/g], ['「線」', /線/g], ['「線ぎわ」', /線ぎわ/g],
  ['「置き方」', /置き方/g], ['「工夫なし」「工夫あり」', /工夫(なし|あり)/g], ['「別の見方」「別の検査役」', /別の(見方|検査役)/g], ['「地図のほかの決まり」', /地図のほかの決まり/g],
  ['「強さを合わせ直す」', /強さを合わせ直す/g], ['「直した地図」', /直した地図/g], ['「いまの地図」', /いまの地図/g], ['「上から3割」', /上から3割/g], ['「約2倍」「約8倍」', /約[28]倍/g],
  ['「32通り」「40通り」', /32通り|22の置き方|40通り/g], ['「項」', /新しい項/g], ['「相場の値段」', /相場の値段/g], ['「暦」「客の種類」「人の集まり方」', /暦|客の種類|人の集まり方/g],
  ['「置いた数」', /置いた数/g], ['「寄せ」', /寄せ/g], ['「住宅地の値」「工場の値」', /住宅地の数|工場の数|住宅地の値|工場の値/g], ['「束」', /束/g], ['「正式な測定」', /正式な測定/g],
  ['「18か所」', /18か所|12か所を直して13か所/g], ['道の記号', /(^|[^A-Za-z_])(B2|B〜I|[A-J])(?![A-Za-z_0-9])/g],
];
let unexpl = 0; const rows = [];
for (const [name, re] of J) {
  let cnt = 0, first = -1;
  for (const [i, t] of ne) { const m = sx(t).match(re); if (m) { cnt += m.length; if (first < 0) first = i; } }
  if (!cnt) { rows.push(`${name} 0`); continue; }
  const e = expl.find(([w]) => w === name);
  const at = e ? ne.find(([, t]) => t.startsWith(e[1].replace(/\\\|/g, '|'))) : null;
  const ok = at && at[0] <= first;
  if (!ok) unexpl++;
  rows.push(`${name} ${cnt}${ok ? '' : ' ✗説明なし'}`);
}
p(`- 6 検査役の硬い語26種（回数）：${rows.join('・')}`);
p(`- 6 説明なしの硬い語：${unexpl}`);
// 7
const tb = ne.filter(([, t]) => /^\| [A-J]\d?\. /.test(t));
const H = ne.find(([, t]) => /^\| 道 \|/.test(t))[1].split(' | ').map(x => x.replace(/^\| |\s*\|$/g, ''));
const cG = H.findIndex(h => h.startsWith('良い面')), cB = H.findIndex(h => h.startsWith('悪い面')), cN = H.findIndex(h => h.startsWith('満たす数')), cC = H.findIndex(h => h.startsWith('過去'));
let empty = 0, noEdge = []; const withNum = [];
for (const [, t] of tb) {
  const c = t.replace(/^\| /, '').replace(/\s*\|$/, '').split(' | ');
  if (c.length !== H.length || !c[cG] || !c[cB] || !c[cC]) empty++;
  if (/\d/.test(c[cN])) { withNum.push(c[0].split('.')[0]); if (!/ぎりぎり：/.test(c[cN]) && !/^いまのゲームでは 0/.test(c[cN])) noEdge.push(c[0].split('.')[0]); }
}
p(`- 7 道の表：道 ${tb.length}（${tb.map(([, t]) => t.slice(2).split('.')[0]).join('・')}）・列 ${H.length}・良い面か悪い面かぶつかりが空か欄の数の誤り ${empty}・数のある道 ${withNum.join('・')}・そのうち「ぎりぎり：」がない道 ${noEdge.length}${noEdge.length ? '（' + noEdge.join('・') + '）' : ''}（F は「いまのゲームでは 0」の道として除く）`);
// 8
const df = re => { const r = ne.find(([, t]) => re.test(t)); return r ? (r[1].match(/お答えがない場合は([^。]*)/) || [, 'なし ✗'])[1] : '行がない ✗'; };
p(`- 8 既定：主の問い「${df(/^\*\*問い/)}」・小問（1）「${df(/^\*\*小問（1）/)}」・小問（4）「${df(/^\*\*小問（4）/)}」`);
p(`- 8 ぶつかりの欄の「小問2・3のお答えによる」：${ne.filter(([, t]) => /小問2・3のお答えによる/.test(t)).length}`);
const wide = tb.filter(([, t]) => /広い読み。/.test(t));
const regular = wide.filter(([, t]) => /常連を工場のままだと \d|常連を工場のままの数はなし/.test(t));
p(`- 8 広い読みでだけ当たる道 ${wide.length}（${wide.map(([, t]) => t.slice(2).split('.')[0]).join('・')}）・そのうち常連を工場のままにした形の数か「数はなし」がある道 ${regular.length}`);
// 9
p(`- 9 0v74.1 の見出しの〔→0v75〕：${doc.some(l => /^### 0v74\.1 /.test(l) && /〔→0v75/.test(l)) ? 'ある' : 'ない ✗'}・「一緒に選べない道」の行：${ne.filter(([, t]) => /^一緒に選べない道：/.test(t)).length}`);
