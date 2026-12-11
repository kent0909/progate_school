// r2edge.js — 2回目：facts74.md 1章（線ぎわ）を、全部の組に同じ決まりで読み直す。
// 決まり：満たす試しが「ちょうど3回（線）」か「3回未満（落ち）」の置き方、上から3割の工場の町が「2か所以下（線は2以上）」か「ちょうど9か所（線は9以下）」の試し。
// 問いの文の「線ぎわ」の欄が、どの組にも同じ決まりで書かれているかを見るため。使い方：node r2edge.js > r2edge.md
'use strict';
const F = require('./qgit.js')('analysis/stationmap-kojo-v074/facts74.md').split('\n');
const out = ['# r2edge（線ぎわを全部の組に同じ決まりで。`node r2edge.js`。元は facts74.md 1章）', '',
  '| facts74 の行 | 組・工夫 | 合否で通る置き方 | 満たす試しがちょうど3回の置き方 | 3回未満の置き方 | 上から3割の工場の町 最小（線は2） | 最大（線は9） |', '|---|---|---|---|---|---|---|'];
F.forEach((l, i) => {
  const m = l.match(/^- (.+?)：満たす試し（5回のうち）(.+?)｜上位の合否で通る段の比 (.+?)｜上から3割の工場の町 最小 (\d+)（(\d+)回・(.+?)）・最大 (\d+)（(\d+)回・(.+?)）$/);
  if (!m) return;
  const parts = m[2].split('・').map(x => x.trim());
  // 「約2倍（いまのゲーム） 5」「4.5 4」… の形
  const ex3 = [], lt3 = [];
  for (const x of m[2].split(/・(?=[0-9約])/)) { const mm = x.match(/^(.+) (\d)$/); if (!mm) continue; const nm = mm[1].replace('（いまのゲーム）', ''); if (+mm[2] === 3) ex3.push(nm); if (+mm[2] < 3) lt3.push(`${nm}(${mm[2]})`); }
  const mn = +m[4], mx = +m[7];
  out.push(`| ${i + 1} | ${m[1]} | ${m[3].replace(/（いまのゲーム）/g, '')} | ${ex3.join('・') || '—'} | ${lt3.join('・') || '—'} | ${mn}${mn <= 2 ? `（${m[5]}回・${m[6].replace(/（いまのゲーム）/g, '')}）★` : ''} | ${mx}${mx >= 9 ? `（${m[8]}回）★` : ''} |`);
});
out.push('', '- ★＝線から1か所以内（最小が2以下、最大が9以上）。');
console.log(out.join('\n'));
