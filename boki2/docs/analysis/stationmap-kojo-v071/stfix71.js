// stfix71.js — 元の地図と駅を直した地図（out7/maps/tokyo23-stfix7.js）を候補地ごとに比べる（K39）
// 使い方：node stfix71.js > stfix71.md
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const load = f => { const g = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { globalThis: g, window: g, self: g }); return (g.SIMDATA || g.window && g.window.SIMDATA).tokyo23; };
const A = load(path.join(__dirname, '..', '..', '..', 'js', 'data', 'tokyo23.js'));
const B = load(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'maps', 'tokyo23-stfix7.js'));
const sa = A.sites, sb = B.sites;
const keyOf = s => s.id || s.code || JSON.stringify([s.town, s.lat, s.lng]);
const mb = new Map(sb.map(s => [keyOf(s), s]));
let same = 0, stn = 0, walkOnly = 0, other = 0, miss = 0;
const stKey = s => JSON.stringify(s.st != null ? s.st : s.station);
for (const s of sa) {
  const t = mb.get(keyOf(s));
  if (!t) { miss++; continue; }
  const ds = stKey(s) !== stKey(t), dw = s.walk !== t.walk;
  const restSame = JSON.stringify({ ...s, st: 0, station: 0, walk: 0 }) === JSON.stringify({ ...t, st: 0, station: 0, walk: 0 });
  if (!ds && !dw && restSame) same++; else if (ds) stn++; else if (dw) walkOnly++; else other++;
}
console.log('# stfix71（元の地図と直した地図の候補地ごとの比べ）');
console.log(`- 候補地：元 ${sa.length}・直した ${sb.length}・当たらない ${miss}`);
console.log(`- 同じ ${same}・駅を変えた ${stn}・歩きだけ直した ${walkOnly}・ほかが違う ${other}（${same}＋${stn}＋${walkOnly}＋${other}＝${same + stn + walkOnly + other}）`);
console.log(`- 候補地の項目の名（元の地図の1か所目）：${Object.keys(sa[0]).join(',')}`);
// M の18か所の区（K37）
const md = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'KO2_s45_so6.txt'), 'utf8').split('\n').find(l => l.startsWith('SUMMARY6 '));
const mIds = JSON.parse(md.slice(9)).mDetail.map(m => m.id);
const wards = {};
for (const id of mIds) { const s = sa.find(x => x.id === id); wards[s.ward] = (wards[s.ward] || []).concat(s.town); }
console.log(`- M の18か所の区（${Object.keys(wards).length}区）：` + Object.entries(wards).map(([w, t]) => `${w} ${t.length}（${t.join('・')}）`).join('／'));
