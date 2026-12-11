// cmp73.js — 自分の facts73.md の数と、P6 の論証の検査役の出力（P6-check の both66・h2off・no5・robust・margin の .md）を突き合わせる。
// 検査役の台本は呼ばない（出力の .md を読むだけ）。使い方：node cmp73.js > cmp73.md
'use strict';
const fs = require('fs');
const path = require('path');
const C = path.join(__dirname, '..', 'stationmap-kojo-P6-check');
const rd = f => fs.readFileSync(f, 'utf8').split('\n');
const F = rd(path.join(__dirname, 'facts73.md'));
const get = (lines, re) => { const l = lines.find(x => re.test(x)); return l ? l.match(re) : null; };
const names = s => (s || '').split('・').map(x => x.replace(/^F_/, '').replace(/^T_/, '')).filter(x => x && x !== 'なし').sort().join('・');
const out = ['# cmp73（facts73.md と P6 の検査役の出力の突き合わせ。`node cmp73.js`）']; let bad = 0, n = 0;
const cmp = (what, mine, theirs) => { n++; const ok = mine === theirs; if (!ok) bad++; out.push(`- ${ok ? '一致' : '違い'}：${what}｜自分 ${mine}｜検査役 ${theirs}`); };
const B = rd(path.join(C, 'both66.md')), H = rd(path.join(C, 'h2off.md')), N = rd(path.join(C, 'no5.md')), R = rd(path.join(C, 'robust.md')), M = rd(path.join(C, 'margin.md'));
// both66
const bsec = (read, form) => { const i = B.findIndex(l => l.startsWith('## ' + read)); const l = B.slice(i).find(x => x.startsWith(`- ${form}`)); return l.match(/両方 6\/6 ＝ (\d+)（(.*?)）｜T だけ 6\/6 ＝ (\d+)｜A だけ 6\/6 ＝ (\d+)/); };
{ const m = get(F, /両方 6\/6・直した地図・較正：(\d+)（(.*?)）/), t = bsec('書き手のまま', '直較正'); cmp('直較正・両方 6/6', `${m[1]}（${names(m[2])}）`, `${t[1]}（${names(t[2])}）`); }
{ const m = get(F, /両方 6\/6・いまの地図・較正：(\d+)（(.*?)）/), t = bsec('書き手のまま', '元較正'); cmp('元較正・両方 6/6', `${m[1]}（${names(m[2])}）`, `${t[1]}（${names(t[2])}）`); }
{ const m = get(F, /両方 6\/6・直した地図・較正・J7 の読み：(\d+)/), t = bsec('余白2 の別の読み', '直較正'); cmp('直較正・J7 の読み・両方 6/6', m[1], t[1]); }
{ const m = get(F, /片側だけ 6\/6・直した地図・較正：T だけ (\d+)・A だけ (\d+)/), t = bsec('書き手のまま', '直較正'); cmp('直較正・T だけ／A だけ', `${m[1]}／${m[2]}`, `${t[3]}／${t[4]}`); }
// h2off（暗記の線）
for (const [mine, theirs] of [['そのまま・直した地図', 'H2m そのまま・直較正'], ['そのまま・いまの地図', 'H2m そのまま・元較正'], ['暗記の線を外す・直した地図', 'H2m を外す・直較正'], ['暗記の線を外す・いまの地図', 'H2m を外す・元較正']]) {
  const m = F.find(l => l.startsWith(`- ${mine}：`)).match(/：(\d+)（(.*?)）/); const t = H.find(l => l.startsWith(`- ${theirs}：`)).match(/＝ (\d+)（(.*?)）/);
  cmp(mine, `${m[1]}（${names(m[2])}）`, `${t[1]}（${names(t[2])}）`);
}
// no5
for (const [mine, theirs] of [['⑪5 を外す・直した地図', '⑪5 を外す・直較正'], ['⑪5 を外す・いまの地図', '⑪5 を外す・元較正']]) {
  const m = F.find(l => l.startsWith(`- ${mine}：`)).match(/：(\d+)（(.*?)）/); const t = N.find(l => l.startsWith(`- ${theirs}：`)).match(/＝ (\d+)（(.*?)）/);
  cmp(mine, `${m[1]}（${names(m[2])}）`, `${t[1]}（${names(t[2])}）`);
}
// robust
{ const m = get(F, /32の設定.*?残る数：(.*)$/)[1].split('・'); for (const x of m) { const [b, k] = x.split(' '); const t = R.find(l => l.startsWith(`- ${b}：`)).match(/：(\d+)/)[1]; cmp(`32の設定・${b}`, k, t); } }
const rrow = (dan, read, col) => R.find(l => l.startsWith(`| ${dan} | ${read} |`)).split(' | ')[col].replace(/ \|$/, '');
{ const m = get(F, /3段（2\.14 を外す）・直した地図・較正：T と A の両方 ○ ＝ (\d+)（(.*?)）/); cmp('3段・書き手のまま・直較正', `${m[1]}（${names(m[2])}）`, `${rrow('3段', 'w', 4).split('・').length}（${names(rrow('3段', 'w', 4))}）`); }
{ const m = get(F, /4段（2\.14 を入れる）・いまの地図・較正：T と A の両方 ○ ＝ (\d+)（(.*?)）/); cmp('4段・書き手のまま・元較正', `${m[1]}（${names(m[2])}）`, `${rrow('4段', 'w', 2).split('・').length}（${names(rrow('4段', 'w', 2))}）`); }
// margin
{ const i = M.findIndex(l => l === '## T_mJx_P'); const tl = M[i + 2], al = M[i + 3], am = M[i + 3 - 0];
  const tm = tl.match(/2\/6:(\d+)/)[1]; cmp('T_mJx_P・2.14・seed 6 の T の上位', get(F, /seed 6：T の M の上位30% ＝ (\d+)/)[1], tm);
  const amax = M[i + 3].match(/最大 (\d+)/); const aline = M.slice(i).find(l => l.startsWith('- A：')); cmp('T_mJx_P の A の上位の最大', get(F, /A の M の上位30%：20列の最小 \d+・最大 (\d+)/)[1], aline.match(/最大 (\d+)/)[1]); }
out.push(`- 合計：比べた ${n}・違い ${bad}`);
console.log(out.join('\n'));
