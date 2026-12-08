// 判定役 v05：M の18か所の値（KM：W・per1000、day、段、歩き、家賃の基準）と、m1・m2（W<1万）・m9（per1000≧9.0）の当たる所、置き値の表。
// 使い方：node mlist.js > mlist.md
const path = require('path'); const D = path.join(__dirname, '../stationmap-kojo-draft/out5');
const L = require(path.join(D, 'libk5.js')); const KD = require(path.join(D, '../kojodata3.js'));
for (const s0 of L.sites) if (s0.dayFilled && s0.type === 'kojo') s0.day = 1; // DAYNULL1=1 と同じ
const P = L.params({}); const KM = KD.load(L.T); const KS = KD.typeSets(L.T, KM, {});
const M = L.sites.filter((s) => s.type === 'kojo' && !KS.R1.has(s.id));
console.log('| 町 | W | per1000 | day | m1・m2 が当たる（W<1万） | m9 が当たる（per1000≧9） | m8 の ω（k=0.75） | 段 | 歩き | 家賃の基準（円/坪） |'); console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const s of M) { const m = KM[s.id]; console.log(`| ${s.town} | ${m ? m.W : '—'} | ${m ? m.per1000 : '—'} | ${s.day} | ${m && m.W < 10000 ? '○' : '×'} | ${m && m.per1000 >= 9 ? '○' : '×'} | ${(0.75 * (1 - s.day)).toFixed(3)} | ${s.tier} | ${s.walk} | ${Math.round(L.rentOf(s, P, 0))} |`); }
console.log(`\nM ${M.length}・W<1万 ${M.filter((s) => KM[s.id] && KM[s.id].W < 1e4).length}・per1000≧9 ${M.filter((s) => KM[s.id] && KM[s.id].per1000 >= 9).length}・R1 ${KS.R1.size}`);
console.log(`P.attr ${JSON.stringify(P.attr)}\nP.pRef ${JSON.stringify(P.pRef)}\nP.capLunch ${P.capLunch}\nP.ret ${JSON.stringify(P.ret)}\nP.cal のキー ${Object.keys(P.cal || {}).join(',')}\nWREF ${KD.WREF}`);
