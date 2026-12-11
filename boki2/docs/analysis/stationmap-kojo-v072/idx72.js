// idx72.js — 版0.7.2 の 0v72 章の確かめ（直し役の台本。idx71.js を写して、版0.7.1 の検査書2本に合わせた）
// 1. 〈略名:行「語句」〉の語句が、その出力・原文の行に本当にあるか（表の「|」は「｜」に読みかえる）
// 2. 頭の結論の直し（0v72.1）の〔向き:良|悪|中:系統〕を数える
// 3. 指摘の表（0v72.14）：判定役の J1〜J8・K34、論証の検査役の「言えない」「範囲を限れば言える」と言い過ぎ（楽観・悲観）の R、問い2 で「一部」の W が1行ずつあるか。
//    採否の値。採らない・一部の行の理由（学習効果・面白さ・正しさ・規約）
// 4. 直した所：〔v072:番号〕の印が設計書・依頼書2本のどの行にあるかを数え、表の「直した所」の升と突き合わせる（--fill で升を書きかえる）
// 5. 0v72 章に「第一の候補」「勧める」がないか
// 6. 問いの下書き（0v72.7）：道の表の列（良い面・悪い面・根拠の数・過去の決定とのぶつかり）、根拠の数と根拠の表（0v72.7 の「根拠の表」）の行の数、誘導の語、J3（13）・J6（南千住7丁目）
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const R = path.join(D, '..');
const V1 = path.join(__dirname, '..', 'stationmap-kojo-v071');
const FILES = {
  F72: path.join(__dirname, 'facts72.md'), CM72: path.join(__dirname, 'cmp72.md'),
  F71: path.join(V1, 'facts71.md'), F71b: path.join(V1, 'facts71b.md'), A71: path.join(V1, 'AFTER71.md'),
  RA: path.join(D, 'audit', 'STATIONMAP-KOJO-v071-reasoning.md'), JA: path.join(D, 'audit', 'STATIONMAP-KOJO-v071-judge.md'),
  OW: path.join(D, 'OWNER-WORDS.md'), PL: path.join(D, 'analysis', 'stationmap-kojo-draft', 'PLAN.md'), Q: path.join(D, 'QUALITY.md'),
  CL: path.join(R, '..', 'CLAUDE.md'),
};
const DOCS = {
  DESIGN: path.join(D, 'DESIGN-STATIONMAP-KOJO.md'),
  DATA: path.join(D, 'CODEX-TASK-stationmap-data-kojo.md'),
  ADD1: path.join(D, 'CODEX-TASK-stationmap-sim-2-ADD1.md'),
};
const fill = process.argv.includes('--fill');
const p = s => console.log(s);
const norm = s => s.replace(/\s*[|｜]\s*/g, '｜').replace(/^｜|｜$/g, '');
const cache = {};
const lines = k => (cache[k] = cache[k] || fs.readFileSync(FILES[k], 'utf8').split('\n'));

let doc = fs.readFileSync(DOCS.DESIGN, 'utf8').split('\n');
const a = doc.findIndex(l => /^## 0v72\. /.test(l));
const b = doc.findIndex(l => /^## 0v71\. /.test(l));
const sec = (re, re2) => { const i = doc.findIndex((l, k) => k >= a && k < b && re.test(l)); if (i < 0) return [b, b]; const j = doc.findIndex((l, k) => k > i && re2.test(l)); return [i, j < 0 || j > b ? b : j]; };
p('# idx72（0v72 章の確かめ。`node idx72.js`）');
p(`- 0v72 章：設計書 ${a + 1}〜${b} 行・「## 0v72」で始まる行 ${doc.filter(l => /^## 0v72/.test(l)).length}`);

// 1. 引用
const cites = [];
for (let i = a; i < b; i++) for (const m of doc[i].matchAll(/〈([A-Za-z0-9]+):(\d+)「(.*?)」〉/g)) cites.push({ at: i + 1, f: m[1], n: +m[2], q: m[3] });
const bad = [];
for (const c of cites) {
  if (!FILES[c.f]) { bad.push(`${c.at}行：略名 ${c.f} がない`); continue; }
  const ln = lines(c.f)[c.n - 1];
  if (ln === undefined) { bad.push(`${c.at}行：${c.f}:${c.n} の行がない`); continue; }
  if (!norm(ln.replace(/\*\*/g, '')).includes(norm(c.q.replace(/\*\*/g, '')))) bad.push(`${c.at}行：${c.f}:${c.n} に「${c.q}」がない`);
}
p(`- 引用〈略名:行「語句」〉：${cites.length}・行に語句がない ${bad.length}`);
for (const x of bad) p(`  - ✗ ${x}`);

// 2. 向き
{
  const [i, j] = sec(/^### 0v72\.1 /, /^### 0v72\.2 /);
  const cnt = {};
  for (let k = i; k < j; k++) for (const m of doc[k].matchAll(/〔向き:(良|悪|中):([^〕]+)〕/g)) { const key = `${m[1]}・${m[2]}`; cnt[key] = (cnt[key] || 0) + 1; }
  p(`- 0v72.1 の向き（${i + 1}〜${j} 行）：${Object.entries(cnt).sort().map(([k, v]) => `${k} ${v}`).join('／')}`);
  const fam = {};
  for (const [k, v] of Object.entries(cnt)) { const [d, f] = k.split('・'); fam[f] = fam[f] || { 良: 0, 悪: 0, 中: 0 }; fam[f][d] += v; }
  p(`  - 系統ごと（良・悪・中）：${Object.entries(fam).map(([f, o]) => `${f} ${o.良}・${o.悪}・${o.中}`).join('／')}`);
}

// 3. 指摘の表
const want = [];
for (const l of fs.readFileSync(FILES.JA, 'utf8').split('\n')) { const m = l.match(/^\| (J\d+|K34) \|/); if (m && !want.includes(m[1])) want.push(m[1]); }
const nJ = want.length;
const rsn = fs.readFileSync(FILES.RA, 'utf8').split('\n');
for (const l of rsn) {
  const c = l.split('|').map(x => x.trim());
  if (/^R\d+$/.test(c[1] || '') && (/言えない|範囲を限れば/.test(c[4]) || /楽観|悲観/.test(c[5]))) want.push(c[1]);
}
const nR = want.length - nJ;
for (const l of rsn) { const m = l.match(/^\| (W\d+) \| 一部 \|/); if (m) want.push(m[1]); }
const nW = want.length - nJ - nR;
const [ti, tj] = sec(/^### 0v72\.14 /, /^### 0v72\.15 /);
const rows = {}, rowAt = {};
for (let k = ti; k < tj; k++) {
  const c = doc[k].split('|').map(x => x.trim());
  if (/^(J|K|R|W)\d+$/.test(c[1] || '')) { rows[c[1]] = (rows[c[1]] || []).concat([c]); rowAt[c[1]] = k; }
}
const miss = want.filter(w => !rows[w]), dup = Object.keys(rows).filter(w => rows[w].length > 1), extra = Object.keys(rows).filter(w => !want.includes(w));
const verdict = { 採る: 0, 一部: 0, 採らない: 0 };
const vbad = [];
for (const w of want) if (rows[w]) {
  const v = rows[w][0][2];
  const k = /^採らない/.test(v) ? '採らない' : /^一部/.test(v) ? '一部' : /^採る/.test(v) ? '採る' : null;
  if (!k) vbad.push(`${w}：採否「${v}」`); else verdict[k]++;
  if ((k === '採らない' || k === '一部') && !/学習効果|面白さ|正しさ|規約/.test(v)) vbad.push(`${w}：${k}の理由が4つのどれでもない`);
}
p(`- 指摘の表（${ti + 1}〜${tj} 行）：求める番号 ${want.length}（判定の J・K34 ${nJ}・論証の R ${nR}・論証の W の一部 ${nW}）・表の行 ${Object.keys(rows).length}・抜け ${miss.length}${miss.length ? '（' + miss.join('・') + '）' : ''}・二重 ${dup.length}${dup.length ? '（' + dup.join('・') + '）' : ''}・ほかの番号 ${extra.length}${extra.length ? '（' + extra.join('・') + '）' : ''}`);
p(`- 採否：採る ${verdict.採る}・一部 ${verdict.一部}・採らない ${verdict.採らない}・形の誤り ${vbad.length}`);
for (const x of vbad) p(`  - ✗ ${x}`);

// 4. 直した所
const tagAt = {};
for (const [nm, f] of Object.entries(DOCS)) {
  const Ls = nm === 'DESIGN' ? doc : fs.readFileSync(f, 'utf8').split('\n');
  Ls.forEach((l, k) => {
    if (nm === 'DESIGN' && k >= ti && k < tj) return;
    for (const m of l.matchAll(/〔v072:([JKRW]\d+)〕/g)) (tagAt[m[1]] = tagAt[m[1]] || []).push(`${nm}:${k + 1}`);
  });
}
const noFix = [], diff = [];
for (const w of want) if (rows[w]) {
  const got = [...new Set(tagAt[w] || [])].join('・') || 'なし';
  if (!tagAt[w]) noFix.push(w);
  if (rows[w][0][4] !== got) diff.push(w);
  if (fill) { const c = rows[w][0].slice(); c[4] = got; doc[rowAt[w]] = c.join(' | ').replace(/^ /, '').replace(/ $/, ''); }
}
p(`- 直した所の印〔v072:番号〕：印のない番号 ${noFix.length}${noFix.length ? '（' + noFix.join('・') + '）' : ''}・表の升と印の行の食い違い ${diff.length}${fill ? '（--fill で升を書きかえた）' : ''}`);
if (fill) fs.writeFileSync(DOCS.DESIGN, doc.join('\n'));

// 5. 勧めの語
{
  let n = 0; for (let k = a; k < b; k++) if (/第一の候補|勧める/.test(doc[k])) n++;
  p(`- 勧めの語（2つ。正規表現は台本の5）のある行：0v72 章 ${n}`);
}

// 6. 問いの下書き
{
  const [i, j] = sec(/^### 0v72\.7 /, /^### 0v72\.8 /);
  const hd = doc.findIndex((l, k) => k >= i && k < j && /^> \| 道 \|/.test(l));
  const head = hd < 0 ? [] : doc[hd].split('|').map(x => x.trim());
  const need = ['良い面', '悪い面', '根拠の数', '過去の決定とのぶつかり'];
  const col = n => head.findIndex(h => h.includes(n));
  p(`- 問いの下書き（${i + 1}〜${j} 行）の道の表：列 ${need.map(n => `${n} ${col(n) > 0 ? 'あり' : 'なし'}`).join('・')}`);
  // 根拠の表
  const ev = {};
  for (let k = i; k < j; k++) { const m = doc[k].match(/^\| ([A-K]2?)-(良|悪)-(\d+) \|/); if (m) { const key = `${m[1]}-${m[2]}`; ev[key] = (ev[key] || 0) + 1; } }
  const cnt = x => x.split('。').map(y => y.trim()).filter(Boolean).length;
  let mism = 0, emptyBad = 0; const rowsQ = [];
  for (let k = hd + 2; hd >= 0 && k < j && /^> \| /.test(doc[k]); k++) {
    const c = doc[k].split('|').map(x => x.trim());
    const road = (c[1].match(/^([A-K]2?)\./) || [])[1];
    const m = (c[col('根拠の数')] || '').match(/良\s*(\d+)・悪\s*(\d+)/);
    const g = m ? +m[1] : -1, bb = m ? +m[2] : -1;
    const eg = ev[`${road}-良`] || 0, eb = ev[`${road}-悪`] || 0;
    if (g !== eg || bb !== eb) mism++;
    const clash = c[col('過去の決定とのぶつかり')] || '';
    if (!clash || clash === '—') emptyBad++;
    rowsQ.push(`${road}：良 ${eg}・悪 ${eb}（表の升 ${g}・${bb}）・文 良 ${cnt(c[col('良い面')] || '')}・悪 ${cnt(c[col('悪い面')] || '')}・ぶつかりの日付 ${(clash.match(/\d+\/\d+/g) || []).join('・') || 'なし'}`);
  }
  p(`- 道の行 ${rowsQ.length}・根拠の数と根拠の表の行の食い違い ${mism}・ぶつかりの欄が空 ${emptyBad}`);
  for (const r of rowsQ) p(`  - ${r}`);
  const LEAD = /おすすめ|有望|唯一|ぜひ|べき|一番よい|いちばんよい|最善|安心|確実に|残念|不利|有利/;
  let nl = 0; const at = [];
  for (let k = i; k < j; k++) if (/^>/.test(doc[k]) && LEAD.test(doc[k])) { nl++; at.push(k + 1); }
  p(`- 下書き（「>」の行）の誘導の語（正規表現は台本の6）のある行：${nl}${nl ? '（' + at.join('・') + '）' : ''}`);
  const body = doc.slice(i, j).filter(l => /^>/.test(l)).join('\n');
  p(`- 下書きに J6「南千住7丁目」：${/南千住7丁目/.test(body) ? 'ある' : 'ない'}・J3「13」の組の数：${/13の置き方|13組|13 の/.test(body) ? 'ある' : 'ない'}`);
}
