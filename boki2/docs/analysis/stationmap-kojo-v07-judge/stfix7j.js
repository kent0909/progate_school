// 版0.7 の判定役の台本 8：元の地図（js/data/tokyo23.js）と駅を直した地図（out7/maps/tokyo23-stfix7.js）を比べ、0v7.3 の数を数える。
// 段は駅の tier（stations の tier）で見る。使い方：node stfix7j.js > stfix7j.md
const path = require('path');
const load = (f) => { const g = {}; const vm = require('vm'); const ctx = { window: g, globalThis: g, self: g }; vm.createContext(ctx); vm.runInContext(require('fs').readFileSync(f, 'utf8').replace('(function (g) {', '(function (g) {'), ctx); return (ctx.SIMDATA || g.SIMDATA || ctx.window.SIMDATA).tokyo23; };
const A = load(path.join(__dirname, '../../../js/data/tokyo23.js'));
const B = load(path.join(__dirname, '../stationmap-kojo-draft/out7/maps/tokyo23-stfix7.js'));
const P = (s) => console.log(s);
const tierA = Object.fromEntries(A.stations.map((s) => [s.id, s.tier]));
const tierB = Object.fromEntries(B.stations.map((s) => [s.id, s.tier]));
const bId = Object.fromEntries(B.sites.map((s) => [s.id, s]));
let same = 0, ch = 0, up = 0, down = 0, eq = 0, stCh = 0, walkOnly = 0; const kojoCh = [];
for (const a of A.sites) {
  const b = bId[a.id];
  if (a.st === b.st && a.walk === b.walk) { same++; continue; }
  ch++; if (a.st !== b.st) stCh++; else walkOnly++;
  const ta = tierA[a.st], tb = tierB[b.st];
  if (tb > ta) up++; else if (tb < ta) down++; else eq++;
  if (a.type === 'kojo') kojoCh.push(`${a.town}（${a.st}→${b.st}, ${a.walk}→${b.walk}）`);
}
P('<!-- 判定役の台本 stfix7j.js の出力 -->');
P(`# stfix7j：候補地 ${A.sites.length}・${B.sites.length}、駅 ${A.stations.length}・${B.stations.length}`);
P(`- 同じ ${same}・直した ${ch}（駅を変えた ${stCh}・歩きだけ ${walkOnly}）`);
P(`- 直した所の段（駅の tier）：上がる ${up}・下がる ${down}・同じ ${eq}`);
P(`- 歩き 1,000m 越え：元 ${A.sites.filter((s) => s.walk > 1000).length}（工場 ${A.sites.filter((s) => s.walk > 1000 && s.type === 'kojo').length}）→ 直した ${B.sites.filter((s) => s.walk > 1000).length}（工場 ${B.sites.filter((s) => s.walk > 1000 && s.type === 'kojo').length}）`);
P(`- 工場で直した所 ${kojoCh.length}：${kojoCh.join('・')}`);
P(`- 段の表し方の注：tier の値の大きい方を「上がる」とした（tier 1 が人通りの少ない段かどうかは地図の定義による）`);
