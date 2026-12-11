// idx73.js — 版0.7.3 の 0v73 章の確かめ（直し役の台本）。使い方：node idx73.js
// 1. 〈略名:行「語句」〉の語句が、その出力・原文の行にあるか（「|」と「｜」は同じに読む）
// 2. 道の表（0v73.1）の列：良い面・悪い面・駅を直した地図の T と A・いまの地図の T と A・根拠の数・過去の決定とのぶつかり。
//    道ごとに根拠の数（良 n・悪 m）と根拠の表の行の数が同じか。ぶつかりの欄が空でないか。T と A の欄に T と A の両方があるか
// 3. 下書き（「>」の行）の数の当て先：行の数の字が、その行の根拠（表の行はその道・選択肢の根拠、ほかの行は行末の〔根拠:…〕）の
//    「出力の行」の引用の中にあるか。日付（11/17・11/25・12/4）・「（2回目）」・小問の番号・英字と数字の混ざった名（B2・V_C3 など）は数えない
// 4. 小問（1）〜（4）があり、それぞれ選択肢が2つ以上・根拠の数が根拠の表と同じか。道 A に「出してよいか」がないか
// 5. 札・勧めの語（主の合格・推し・勧め・第一の候補）が 0v73 章にないか。下書きの誘導の語
// 6. 0v72.7 の見出しに〔→0v73〕があるか
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const FILES = {
  F73: path.join(__dirname, 'facts73.md'), F72: path.join(D, 'analysis', 'stationmap-kojo-v072', 'facts72.md'), F71: path.join(D, 'analysis', 'stationmap-kojo-v071', 'facts71.md'),
  DEC: path.join(D, 'analysis', 'stationmap-kojo-v072', 'decisions-P6.md'), RA6: path.join(D, 'audit', 'STATIONMAP-KOJO-P6-decisions-reasoning.md'),
  OW: path.join(D, 'OWNER-WORDS.md'), PL: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN.md'),
};
const norm = s => s.replace(/\*\*/g, '').replace(/\s*[|｜]\s*/g, '｜').replace(/^｜|｜$/g, '');
const cache = {}; const lines = k => (cache[k] = cache[k] || fs.readFileSync(FILES[k], 'utf8').split('\n'));
const doc = fs.readFileSync(path.join(D, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const p = s => console.log(s);
const a = doc.findIndex(l => /^## 0v73\. /.test(l)), b = doc.findIndex(l => /^## 0v72\. /.test(l));
p('# idx73（0v73 章の確かめ。`node idx73.js`）');
p(`- 0v73 章：設計書 ${a + 1}〜${b} 行・「## 0v73」で始まる行 ${doc.filter(l => /^## 0v73/.test(l)).length}`);
// 1
const cites = []; const bad = [];
for (let i = a; i < b; i++) for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) cites.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] });
for (const c of cites) {
  if (!FILES[c.f]) { bad.push(`${c.at}行：略名 ${c.f} がない`); continue; }
  const ln = lines(c.f)[c.n - 1];
  if (ln === undefined || !norm(ln).includes(norm(c.q))) bad.push(`${c.at}行：${c.f}:${c.n} に「${c.q}」がない`);
}
p(`- 1 引用：${cites.length}・行に語句がない ${bad.length}`); for (const x of bad) p(`  - ✗ ${x}`);
// 下書きの範囲と根拠の表
const s1 = doc.findIndex((l, k) => k >= a && /^### 0v73\.1 /.test(l)), s2 = doc.findIndex((l, k) => k > s1 && /^### 0v73\.2 /.test(l));
const ev = {};
for (let i = s1; i < s2; i++) { const m = doc[i].match(/^\| ((?:[A-I]2?|背|Q[1-4][ア-エ])-?(?:良|悪)?-\d+) \| (.*?) \| (.*) \|$/); if (m) ev[m[1]] = [...m[3].matchAll(/〈[A-Za-z0-9]+:\d+「(.*?)」〉/g)].map(x => x[1]).join(' ／ '); }
p(`- 根拠の表の行：${Object.keys(ev).length}`);
const cells = l => l.replace(/^> \|/, '').replace(/\|\s*$/, '').split(' | ').map(x => x.trim());
// 2
const head = doc.slice(s1, s2).find(l => /^> \| 道 \|/.test(l));
const H = cells(head);
const need = ['良い面', '悪い面', '駅を直した地図の T と A', 'いまの地図の T と A', '根拠の数', '過去の決定とのぶつかり'];
p(`- 2 道の表の列：${need.map(c => `${c} ${H.some(h => h.startsWith(c)) ? 'あり' : 'なし'}`).join('・')}`);
const col = c => H.findIndex(h => h.startsWith(c));
const rows = []; let ng = 0, empty = 0, noTA = 0;
const evCount = (pre, k) => Object.keys(ev).filter(id => id.startsWith(pre + '-' + k + '-')).length;
for (let i = s1; i < s2; i++) {
  const m = doc[i].match(/^> \| ([A-I]2?)\. /); if (!m) continue;
  const c = cells(doc[i]); const r = m[1]; rows.push([r, i]);
  const g = c[col('根拠の数')].match(/良 (\d+)・悪 (\d+)/);
  const okc = g && +g[1] === evCount(r, '良') && +g[2] === evCount(r, '悪'); if (!okc) ng++;
  if (!c[col('過去の決定とのぶつかり')]) empty++;
  for (const k of ['駅を直した地図の T と A', 'いまの地図の T と A']) { const v = c[col(k)]; if (!(/—/.test(v) || (/T /.test(v) && /A /.test(v)) || /I /.test(v))) noTA++; }
  p(`  - ${r}：根拠の数 ${g ? g[1] + '・' + g[2] : 'なし'}（根拠の表 ${evCount(r, '良')}・${evCount(r, '悪')}）${okc ? '' : ' ✗'}`);
}
p(`- 道の行 ${rows.length}・根拠の数の食い違い ${ng}・ぶつかりの欄が空 ${empty}・T と A の欄の形の誤り ${noTA}`);
// 4 小問
const qs = []; let qng = 0;
for (let i = s1; i < s2; i++) {
  const m = doc[i].match(/^> \*\*小問（([1-4])）/); if (!m) continue;
  const n = m[1]; const opts = [];
  for (let k = i + 1; k < s2 && !/^> \*\*小問/.test(doc[k]) && /^>/.test(doc[k]); k++) { const o = doc[k].match(/^> \| ([ア-エ])\. /); if (o) opts.push([o[1], k]); }
  for (const [o, k] of opts) { const c = cells(doc[k]); const g = c.find(x => /^良 \d+・悪 \d+$/.test(x)); const gm = g && g.match(/良 (\d+)・悪 (\d+)/); const id = `Q${n}${o}`; if (!gm || +gm[1] !== evCount(id, '良') || +gm[2] !== evCount(id, '悪')) qng++; if (!c[c.length - 1]) qng++; }
  qs.push(`小問（${n}）選択肢 ${opts.length}`);
}
p(`- 4 小問：${qs.join('・')}・小問の数 ${qs.length}・選択肢の根拠の数の食い違いか、ぶつかりの欄が空 ${qng}`);
const rowA = rows.find(r => r[0] === 'A');
p(`- 4 道 A に「出してよいか」：${rowA && /出してよいか/.test(doc[rowA[1]]) ? 'ある ✗' : 'ない'}`);
// 3 数の当て先
const strip = l => l.replace(/〔根拠:[^〕]*〕/g, '').replace(/良 \d+・悪 \d+/g, '').replace(/11\/25（2回目）/g, '').replace(/1[12]\/\d{1,2}/g, '').replace(/小問（?\d）?|小問\d/g, '').replace(/[A-Za-z][A-Za-z0-9_']*\d[A-Za-z0-9_']*/g, '').replace(/（[1-4]）/g, '');
const has = (q, t) => new RegExp(`(?<![\\d./])${t.replace('.', '\\.')}(?![\\d]|/\\d|\\.\\d)`).test(q);
let nNum = 0; const miss = [];
let curQ = null;
for (let i = s1; i < s2; i++) {
  const l = doc[i]; if (!/^>/.test(l)) continue;
  const qm = l.match(/^> \*\*小問（([1-4])）/); if (qm) curQ = qm[1];
  if (/^> \| (道|選択肢|---)/.test(l)) continue;
  let ids = [];
  const t = l.match(/〔根拠:([^〕]*)〕/); if (t) ids = t[1].split(',');
  const rm = l.match(/^> \| ([A-I]2?)\. /); if (rm) ids = Object.keys(ev).filter(id => id.startsWith(rm[1] + '-') || id.startsWith('背-'));
  const om = l.match(/^> \| ([ア-エ])\. /); if (om && curQ) ids = Object.keys(ev).filter(id => id.startsWith(`Q${curQ}${om[1]}-`));
  const q = ids.map(id => ev[id] || '').join(' ／ ');
  for (const tok of strip(l).match(/\d+(?:\.\d+)?(?:\/\d+)?/g) || []) { nNum++; if (!has(q, tok)) miss.push(`${i + 1}行：「${tok}」${ids.length ? '' : '（根拠の印なし）'}`); }
}
p(`- 3 下書きの数の字 ${nNum}・当て先がない ${miss.length}`); for (const x of miss) p(`  - ✗ ${x}`);
// 5
const ban = /主の合格|推し|勧め|第一の候補/;
p(`- 5 札・勧めの語（主の合格・推し・勧め・第一の候補）のある行：${doc.slice(a, b).filter(l => ban.test(l)).length}`);
const lead = /おすすめ|有望|唯一の道|ぜひ|べき|一番よい|いちばんよい|最善|安心|確実に|残念|不利|有利/;
p(`- 5 下書き（「>」の行）の誘導の語のある行：${doc.slice(s1, s2).filter(l => /^>/.test(l) && lead.test(l)).length}`);
// 6
p(`- 6 0v72.7 の見出しの〔→0v73〕：${doc.some(l => /^### 0v72\.7 /.test(l) && /〔→0v73/.test(l)) ? 'ある' : 'ない'}`);
