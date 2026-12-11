// idx74.js — 版0.7.4 の 0v74 章の確かめ（直し役の台本）。使い方：node idx74.js
// 1. 〈略名:行「語句」〉の語句が、その出力・原文の行にあるか（「|」と「｜」は同じに読む）
// 2. 数の当て先：出す文（0v74.1 の「>」の行）の数の字が、その行の根拠の引用の中にあるか。
//    表の道の行＝その道の根拠と背景の根拠、小問の選択肢の行＝その選択肢の根拠、ほかの行＝当て先の表（0v74.2）の根拠。
//    「N回のうちM回」は本文・引用とも「M/N」に読みかえて突き合わせる。選択肢の行には背景の根拠も当てる。
//    日付（10/24・11/17・11/25・12/4）・「（2回目）」・小問の番号・行頭の番号（「1.」）・英字と数字の混ざった名（B2）は数えない
// 3. 根拠の数：付録の「根拠の数」の表（良 n・悪 m）と、根拠の表の行の数が同じか。道の行・選択肢の行が根拠の数の表にあるか
// 4. 誘導の語（出す文）と札の語（0v74 章全体）
// 5. 出す文の中身のある行と字の数（0v73.1 の「>」の行と比べる）
// 6. 説明なしの専門語10（seed・K0・V_C3・m1/m2・I（並べ方の記号）・/20・2.14・世界・判定役・32の設定）が出す文にないか。〔根拠〕の札がないか
// 7. 道の表：全部の道に「別の見方では」と「線ぎわ」の欄があり、空でないか
// 8. 小問4つと、それぞれの「お答えがない場合」の行
// 9. 0v73 と 0v73.1 の見出しの〔→0v74〕
// 10. 採否の表（0v74.3）に R1〜R18・E12・小問（3）があるか
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const FILES = {
  F74: path.join(__dirname, 'facts74.md'), F73: path.join(D, 'analysis', 'stationmap-kojo-v073', 'facts73.md'),
  F72: path.join(D, 'analysis', 'stationmap-kojo-v072', 'facts72.md'), F71: path.join(D, 'analysis', 'stationmap-kojo-v071', 'facts71.md'),
  DEC: path.join(D, 'analysis', 'stationmap-kojo-v072', 'decisions-P6.md'), RA6: path.join(D, 'audit', 'STATIONMAP-KOJO-P6-decisions-reasoning.md'),
  QC: path.join(D, 'audit', 'STATIONMAP-KOJO-v073-question-check.md'),
  OW: path.join(D, 'OWNER-WORDS.md'), PL: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN.md'),
  SF: path.join(D, 'analysis', 'stationmap-kojo-draft', 'out7', 'stfix7.md'), BIZ: path.join(D, 'BIZ-RAMENCOUNT23.md'),
};
const norm = s => s.replace(/\*\*/g, '').replace(/\s*[|｜]\s*/g, '｜').replace(/^｜|｜$/g, '');
const cache = {}; const lines = k => (cache[k] = cache[k] || fs.readFileSync(FILES[k], 'utf8').split('\n'));
const doc = fs.readFileSync(path.join(D, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const p = s => console.log(s);
const find = (re, from = 0) => doc.findIndex((l, k) => k >= from && re.test(l));
const a = find(/^## 0v74\. /), b = find(/^## 0v73\. /);
const s1 = find(/^### 0v74\.1 /, a), s2 = find(/^### 0v74\.2 /, a), s3 = find(/^### 0v74\.3 /, a), s4 = find(/^### 0v74\.4 /, a);
p('# idx74（0v74 章の確かめ。`node idx74.js`）');
p(`- 0v74 章：設計書 ${a + 1}〜${b} 行・「## 0v74」で始まる行 ${doc.filter(l => /^## 0v74/.test(l)).length}`);
// 1 引用
const cites = []; const bad = [];
for (let i = a; i < b; i++) {
  if (i >= s4 && i < find(/^### 0v74\.5 /, a)) continue; // 出力の貼り付けは数えない
  for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) cites.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] });
}
for (const c of cites) {
  if (!FILES[c.f]) { bad.push(`${c.at}行：略名 ${c.f} がない`); continue; }
  const ln = lines(c.f)[c.n - 1];
  if (ln === undefined || !norm(ln).includes(norm(c.q))) bad.push(`${c.at}行：${c.f}:${c.n} に「${c.q}」がない`);
}
p(`- 1 引用：${cites.length}・行に語句がない ${bad.length}`); for (const x of bad) p(`  - ✗ ${x}`);
// 付録の表
const ev = {}; const cnt = {}; const map = {};
for (let i = s2; i < s3; i++) {
  const l = doc[i];
  let m = l.match(/^\| ((?:[A-J]2?|背|Q[1-4][ア-エ])-(?:良|悪|数)?-?\d+) \| (.*?) \| (.*) \|$/);
  if (m) { ev[m[1]] = [...m[3].matchAll(/〈[A-Za-z0-9]+:\d+「(.*?)」〉/g)].map(x => x[1]).join(' ／ '); continue; }
  m = l.match(/^\| ([A-J]2?|Q[1-4][ア-エ]) \| 良 (\d+)・悪 (\d+) \|$/); if (m) { cnt[m[1]] = [+m[2], +m[3]]; continue; }
  m = l.match(/^\| (\d+\.|\*\*[^|]*\*\*) \| ([^|]*) \|$/); if (m) map[m[1]] = m[2].split(',').map(x => x.trim());
}
p(`- 付録：根拠の表の行 ${Object.keys(ev).length}・根拠の数の行 ${Object.keys(cnt).length}・当て先の表の行 ${Object.keys(map).length}`);
const evOf = pre => Object.keys(ev).filter(id => id.startsWith(pre + '-'));
// 3 根拠の数
let ng = 0;
for (const [k, [g, w]] of Object.entries(cnt)) {
  const eg = evOf(k).filter(id => id.startsWith(k + '-良-')).length, ew = evOf(k).filter(id => id.startsWith(k + '-悪-')).length;
  if (eg !== g || ew !== w) { ng++; p(`  - ✗ ${k}：根拠の数 良 ${g}・悪 ${w}／根拠の表 良 ${eg}・悪 ${ew}`); }
  if (eg === 0 || ew === 0) { ng++; p(`  - ✗ ${k}：良い面か悪い面の根拠が0`); }
}
const cells = l => l.replace(/^> \|/, '').replace(/\|\s*$/, '').split(' | ').map(x => x.trim());
const roadRows = []; const optRows = []; let curQ = null;
for (let i = s1; i < s2; i++) {
  const l = doc[i];
  const qm = l.match(/^> \*\*小問（([1-4])）/); if (qm) curQ = qm[1];
  const rm = l.match(/^> \| ([A-J]2?)\. /); if (rm && !curQ) roadRows.push([rm[1], i]);
  const om = l.match(/^> \| ([ア-エ])\. /); if (om && curQ) optRows.push([`Q${curQ}${om[1]}`, i]);
}
let noCnt = 0; for (const [k] of [...roadRows, ...optRows]) if (!cnt[k]) { noCnt++; p(`  - ✗ ${k} が根拠の数の表にない`); }
p(`- 3 根拠の数の食い違い ${ng}・根拠の数の表にない道・選択肢 ${noCnt}（道 ${roadRows.length}・選択肢 ${optRows.length}）`);
// 2 数の当て先
const frac = x => x.replace(/(\d+)回のうち\s*(\d+)回/g, "$2/$1");
const strip = l => frac(l).replace(/^> \d+\. /, '> ').replace(/11\/25（2回目）/g, '').replace(/(?:10|11|12)\/\d{1,2}/g, '').replace(/小問（[1-4]）/g, '').replace(/[A-Za-z][A-Za-z0-9_']*\d[A-Za-z0-9_']*/g, '').replace(/（[1-4]）/g, '');
const has = (q, t) => new RegExp(`(?<![\\d./])${t.replace('.', '\\.')}(?![\\d]|/\\d|\\.\\d)`).test(q);
let nNum = 0; const miss = []; curQ = null;
for (let i = s1; i < s2; i++) {
  const l = doc[i]; if (!/^>/.test(l)) continue;
  const qm = l.match(/^> \*\*小問（([1-4])）/); if (qm) curQ = qm[1];
  if (/^> \| (道|選択肢|---)/.test(l)) continue;
  let ids = [];
  const rm = l.match(/^> \| ([A-J]2?)\. /); if (rm && !curQ) ids = [...evOf(rm[1]), ...evOf('背')];
  const om = l.match(/^> \| ([ア-エ])\. /); if (om && curQ) ids = [...evOf(`Q${curQ}${om[1]}`), ...evOf("背")];
  if (!ids.length) { const key = Object.keys(map).find(k => l.startsWith('> ' + k)); if (key) ids = map[key]; }
  const q = frac(ids.map(id => ev[id] || '').join(' ／ '));
  for (const tok of strip(l).match(/\d+(?:\.\d+)?(?:\/\d+)?/g) || []) { nNum++; if (!has(q, tok)) miss.push(`${i + 1}行：「${tok}」${ids.length ? '' : '（当て先なし）'}`); }
}
p(`- 2 出す文の数の字 ${nNum}・当て先がない ${miss.length}`); for (const x of miss) p(`  - ✗ ${x}`);
// 4
const ban = /主の合格|推し|勧め|第一の候補/;
p(`- 4 札の語（主の合格・推し・勧め・第一の候補）のある行（0v74 章）：${doc.slice(a, b).filter(l => ban.test(l)).length}`);
const lead = /おすすめ|推奨|有望|唯一|ぜひ|べき|一番よい|いちばんよい|最善|安心|確実に|残念|不利|有利/;
const out = doc.slice(s1, s2).filter(l => /^>/.test(l));
p(`- 4 出す文の誘導の語（おすすめ・推奨・有望・唯一・ぜひ・べき・最善 ほか）のある行：${out.filter(l => lead.test(l)).length}`);
// 5 行と字
const content = l => /^>\s*\S/.test(l) && !/^> \|(---|\s*(道|選択肢) \|)/.test(l);
const measure = (x, y) => { const ls = doc.slice(x, y).filter(content); return [ls.length, ls.reduce((s, l) => s + [...l.replace(/^>\s*/, '')].length, 0)]; };
const o1 = find(/^### 0v73\.1 /, b), o2 = find(/^### 0v73\.2 /, b);
const [n74, c74] = measure(s1, s2), [n73, c73] = measure(o1, o2);
p(`- 5 出す文の中身のある行と字：0v74.1 ${n74} 行・${c74} 字／0v73.1 ${n73} 行・${c73} 字（行 ${n74 - n73 >= 0 ? '+' : ''}${n74 - n73}・字 ${c74 - c73 >= 0 ? '+' : ''}${c74 - c73}）${n74 < n73 && c74 < c73 ? '' : ' ✗'}`);
// 6 専門語
const terms = { seed: /seed/i, K0: /K0/, V_C3: /V_C\d/, 'm1/m2': /\bm[12]r?\b/, '/20': /\/20(?!\d)/, '2.14': /2\.14/, '世界': /世界/, '判定役': /判定役/, '32の設定': /32の設定/ };
const res = Object.entries(terms).map(([k, re]) => [k, out.filter(l => re.test(l)).length]);
const iUse = out.filter(l => /(?<![A-Za-z_])I(?![A-Za-z_])/.test(l.replace(/^> \| I\. /, '').replace(/道 I|B〜I|〜I/g, ''))).length;
res.push(['I（並べ方の記号）', iUse]);
const tag = out.filter(l => /〔根拠/.test(l)).length;
p(`- 6 説明なしの専門語のある行：${res.map(([k, n]) => `${k} ${n}`).join('・')}（計 ${res.reduce((s, [, n]) => s + n, 0)}）・〔根拠〕の札のある行 ${tag}`);
// 7 道の表の欄
const head = doc.slice(s1, s2).find(l => /^> \| 道 \|/.test(l)); const H = cells(head);
const cJ = H.findIndex(h => h.startsWith('別の見方')), cL = H.findIndex(h => h.startsWith('線ぎわ'));
let emp = 0; const dash = [];
for (const [r, i] of roadRows) { const c = cells(doc[i]); if (c.length !== H.length) { emp++; p(`  - ✗ ${r}：欄の数 ${c.length}（見出し ${H.length}）`); } if (!c[cJ] || !c[cL]) emp++; if (c[cJ] === '—' || c[cL] === '—') dash.push(r); }
p(`- 7 道の表：「別の見方では」の欄 ${cJ >= 0 ? 'あり' : 'なし ✗'}・「線ぎわ」の欄 ${cL >= 0 ? 'あり' : 'なし ✗'}・道 ${roadRows.length}（${roadRows.map(r => r[0]).join('・')}）・欄が空か欄の数の誤り ${emp}・「—」（数のない道）${dash.join('・') || 'なし'}`);
// 8 小問
const qs = [];
for (let n = 1; n <= 4; n++) {
  const i = find(new RegExp(`^> \\*\\*小問（${n}）`), s1); if (i < 0 || i >= s2) { qs.push(`（${n}）なし ✗`); continue; }
  let k = i + 1; let opts = 0, def = '';
  for (; k < s2 && !/^> \*\*小問/.test(doc[k]); k++) { if (/^> \| [ア-エ]\. /.test(doc[k])) opts++; if (/^> お答えがない場合：/.test(doc[k])) def = doc[k].replace(/^> お答えがない場合：/, ''); }
  qs.push(`（${n}）選択肢 ${opts}・既定 ${def ? 'あり「' + def + '」' : 'なし ✗'}`);
}
p(`- 8 小問：${qs.join('／')}`);
// 9
p(`- 9 〔→0v74〕：0v73 の見出し ${/〔→0v74/.test(doc[b]) ? 'ある' : 'ない ✗'}・0v73.1 の見出し ${/〔→0v74/.test(doc[o1]) ? 'ある' : 'ない ✗'}`);
// 10
const sa = doc.slice(s3, s4).filter(l => /^\| /.test(l)).map(l => cells('> ' + l)[0]);
const want = [...Array.from({ length: 18 }, (_, k) => `R${k + 1}`), 'E12', '小問（3）'];
const lack = want.filter(w => !sa.some(x => x === w || x.startsWith(w + '（') || x.startsWith(w + 'の')));
const verd = doc.slice(s3, s4).filter(l => /^\| /.test(l)).map(l => cells('> ' + l)[1]);
p(`- 10 採否の表：案 ${want.length} のうち、ない ${lack.length}${lack.length ? '（' + lack.join('・') + '）' : ''}・採る ${verd.filter(v => v === '採る').length}・一部 ${verd.filter(v => v === '一部').length}・採らない ${verd.filter(v => v === '採らない').length}`);
