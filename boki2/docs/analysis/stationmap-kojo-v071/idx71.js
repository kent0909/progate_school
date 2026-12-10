// idx71.js — 版0.7.1 の 0v71 章の確かめ（直し役の台本）
// 1. 〈略名:行「語句」〉の語句が、その出力・原文の行に本当にあるか（表の「|」は「｜」に読みかえる）
// 2. 頭の結論（0v71.1）の〔向き:良|悪|中:系統〕を数える
// 3. 指摘の表（0v71.14）：判定役の中・軽の行と W1〜W38 が1行ずつあるか。採否の値。採らない行の理由（4つ）
// 4. 直した所：〔v071:番号〕の印が設計書・依頼書2本のどの行にあるかを数え、表の「直した所」の升と突き合わせる（--fill で升を書きかえる）
// 5. 0v71 と 0v71.5 に「第一の候補」「勧める」がないか
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const R = path.join(D, '..');
const FILES = {
  F71: path.join(__dirname, 'facts71.md'), F71b: path.join(__dirname, 'facts71b.md'), S71: path.join(__dirname, 'stfix71.md'),
  C71: path.join(__dirname, 'cmpr71.md'), TC71: path.join(__dirname, 'tablecmp71.md'), A71: path.join(__dirname, 'AFTER71.md'),
  OW: path.join(D, 'OWNER-WORDS.md'), PX: path.join(D, 'analysis', 'stationmap-kojo-v06-reasoning', 'PLAN-x.md'),
  PA: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN-after.md'), PL: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN.md'),
  N38: path.join(R, 'research', 'notes', 'web', 'kojo7', 'santatsu-295259.md'), N37: path.join(R, 'research', 'notes', 'web', 'kojo7', 'utokyo-a37582.md'), Q: path.join(D, 'QUALITY.md'),
  CL: path.join(R, '..', 'CLAUDE.md'),
};
const DOCS = {
  DESIGN: path.join(D, 'DESIGN-STATIONMAP-KOJO.md'),
  DATA: path.join(D, 'CODEX-TASK-stationmap-data-kojo.md'),
  ADD1: path.join(D, 'CODEX-TASK-stationmap-sim-2-ADD1.md'),
};
const fill = process.argv.includes('--fill');
const p = s => console.log(s);
const norm = s => s.replace(/\s*\|\s*/g, '｜').replace(/^｜|｜$/g, '');
const cache = {};
const lines = k => (cache[k] = cache[k] || fs.readFileSync(FILES[k], 'utf8').split('\n'));

let doc = fs.readFileSync(DOCS.DESIGN, 'utf8').split('\n');
const a = doc.findIndex(l => /^## 0v71\. /.test(l));
const b = doc.findIndex(l => /^## 0v7\. /.test(l));
const sec = (re, re2) => { const i = doc.findIndex(l => re.test(l)); if (i < 0) return [b, b]; const j = doc.findIndex((l, k) => k > i && re2.test(l)); return [i, j < 0 ? b : j]; };
p('# idx71（0v71 章の確かめ。`node idx71.js`）');
p(`- 0v71 章：設計書 ${a + 1}〜${b} 行`);

// 1. 引用
const cites = [];
for (let i = a; i < b; i++) for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) cites.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] });
const bad = [];
for (const c of cites) {
  if (!FILES[c.f]) { bad.push(`${c.at}行：略名 ${c.f} がない`); continue; }
  const L = lines(c.f); const ln = L[c.n - 1];
  if (ln === undefined) { bad.push(`${c.at}行：${c.f}:${c.n} の行がない`); continue; }
  const q = norm(c.q.replace(/\*\*/g, '')), t = norm(ln.replace(/\*\*/g, ''));
  if (!t.includes(q)) bad.push(`${c.at}行：${c.f}:${c.n} に「${c.q}」がない`);
}
p(`- 引用〈略名:行「語句」〉：${cites.length}・行に語句がない ${bad.length}`);
for (const x of bad) p(`  - ✗ ${x}`);

// 2. 向き
{
  const [i, j] = sec(/^### 0v71\.1 /, /^### 0v71\.2 /);
  const cnt = {};
  for (let k = i; k < j; k++) for (const m of doc[k].matchAll(/〔向き:(良|悪|中):([^〕]+)〕/g)) { const key = `${m[1]}・${m[2]}`; cnt[key] = (cnt[key] || 0) + 1; }
  p(`- 0v71.1 の向き（${i + 1}〜${j} 行）：${Object.entries(cnt).sort().map(([k, v]) => `${k} ${v}`).join('／')}`);
  const fam = {};
  for (const [k, v] of Object.entries(cnt)) { const [d, f] = k.split('・'); fam[f] = fam[f] || { 良: 0, 悪: 0, 中: 0 }; fam[f][d] += v; }
  p(`  - 系統ごと（良・悪・中）：${Object.entries(fam).map(([f, o]) => `${f} ${o.良}・${o.悪}・${o.中}`).join('／')}`);
}

// 3. 指摘の表
const judge = fs.readFileSync(path.join(D, 'audit', 'STATIONMAP-KOJO-v07-judge.md'), 'utf8').split('\n');
const want = [];
for (const l of judge) {
  const c = l.split('|').map(x => x.replace(/\*\*/g, '').trim());
  if (/^K\d+$/.test(c[1] || '') && /^(中|軽)/.test(c[6] || '')) want.push(c[1]);
}
const reason = fs.readFileSync(path.join(D, 'audit', 'STATIONMAP-KOJO-v07-reasoning.md'), 'utf8').split('\n');
for (const l of reason) { const m = l.match(/^\| (W\d+)〔/); if (m) want.push(m[1]); }
const [ti, tj] = sec(/^### 0v71\.14 /, /^### 0v71\.15 /);
const rows = {};
const rowAt = {};
for (let k = ti; k < tj; k++) {
  const c = doc[k].split('|').map(x => x.trim());
  if (/^(K|W)\d+$/.test(c[1] || '')) { rows[c[1]] = (rows[c[1]] || []).concat([c]); rowAt[c[1]] = k; }
}
const miss = want.filter(w => !rows[w]), dup = Object.keys(rows).filter(w => rows[w].length > 1), extra = Object.keys(rows).filter(w => !want.includes(w));
const verdict = { 採る: 0, 一部: 0, 採らない: 0 };
const vbad = [];
for (const w of want) if (rows[w]) {
  const v = rows[w][0][2];
  const k = /^採らない/.test(v) ? '採らない' : /^一部/.test(v) ? '一部' : /^採る/.test(v) ? '採る' : null;
  if (!k) vbad.push(`${w}：採否「${v}」`); else verdict[k]++;
  if (k === '採らない' && !/学習効果|面白さ|正しさ|規約/.test(v)) vbad.push(`${w}：採らないの理由が4つのどれでもない`);
}
p(`- 指摘の表（${ti + 1}〜${tj} 行）：求める番号 ${want.length}（判定の中・軽 ${want.filter(x => x[0] === 'K').length}・論証 ${want.filter(x => x[0] === 'W').length}）・表の行 ${Object.keys(rows).length}・抜け ${miss.length}${miss.length ? '（' + miss.join('・') + '）' : ''}・二重 ${dup.length}・ほかの番号 ${extra.length}`);
p(`- 採否：採る ${verdict.採る}・一部 ${verdict.一部}・採らない ${verdict.採らない}・形の誤り ${vbad.length}`);
for (const x of vbad) p(`  - ✗ ${x}`);

// 4. 直した所
const tagAt = {};
for (const [nm, f] of Object.entries(DOCS)) {
  const L = nm === 'DESIGN' ? doc : fs.readFileSync(f, 'utf8').split('\n');
  L.forEach((l, k) => {
    if (nm === 'DESIGN' && k >= ti && k < tj) return;
    for (const m of l.matchAll(/〔v071:([KW]\d+)〕/g)) (tagAt[m[1]] = tagAt[m[1]] || []).push(`${nm}:${k + 1}`);
  });
}
const noFix = [], diff = [];
for (const w of want) if (rows[w]) {
  const got = [...new Set(tagAt[w] || [])].join('・') || 'なし';
  if (!tagAt[w]) noFix.push(w);
  if (rows[w][0][4] !== got) diff.push(w);
  if (fill) { const c = rows[w][0].slice(); c[4] = got; doc[rowAt[w]] = c.join(' | ').replace(/^ /, '').replace(/ $/, ''); }
}
p(`- 直した所の印〔v071:番号〕：印のない番号 ${noFix.length}${noFix.length ? '（' + noFix.join('・') + '）' : ''}・表の升と印の行の食い違い ${diff.length}${fill ? '（--fill で升を書きかえた）' : ''}`);
if (fill) fs.writeFileSync(DOCS.DESIGN, doc.join('\n'));

// 5. 勧めの語
{
  const [i, j] = sec(/^### 0v71\.5 /, /^### 0v71\.6 /);
  let n71 = 0, n5 = 0;
  for (let k = a; k < b; k++) if (/第一の候補|勧める/.test(doc[k])) n71++;
  for (let k = i; k < j; k++) if (/第一の候補|勧める/.test(doc[k])) n5++;
  p(`- 勧めの語（2つ。正規表現は台本の5）のある行：0v71 章 ${n71}（うち 0v71.5 ＝0v7.12 の直し ${n5}）`);
}
