// q2map.js — K39・K37：元の地図と駅を直した地図を id で比べ、M の18か所の区を SUMMARY7 の towns から数える。node q2map.js > q2map.md
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ld = f => { const c = { console }; c.globalThis = c; c.window = c; vm.runInNewContext(fs.readFileSync(f, 'utf8'), c); return c.SIMDATA.tokyo23; };
const A = ld(path.join(__dirname, '..', '..', '..', 'js', 'data', 'tokyo23.js'));
const B = ld(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'maps', 'tokyo23-stfix7.js'));
const bi = new Map(B.sites.map(s => [s.id, s]));
let same = 0, st = 0, walk = 0, else_ = 0, keys = new Set();
for (const s of A.sites) {
  const t = bi.get(s.id);
  for (const k of new Set([...Object.keys(s), ...Object.keys(t)])) if (JSON.stringify(s[k]) !== JSON.stringify(t[k])) keys.add(k);
  if (s.st !== t.st) st++; else if (s.walk !== t.walk) walk++; else if (JSON.stringify(s) === JSON.stringify(t)) same++; else else_++;
}
console.log('# q2map（判定役。`node q2map.js > q2map.md`）');
console.log(`- 候補地 元 ${A.sites.length}・直した ${B.sites.length}：同じ ${same}・駅が違う ${st}・歩きだけ違う ${walk}・ほか ${else_}（違いのある項目：${[...keys].join(',')}）`);
const txt = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'KO2_s214_so6.txt'), 'utf8');
const s7 = JSON.parse(txt.split('\n').find(l => l.startsWith('SUMMARY7 ')).slice(9));
const ids = s7.ids.split(','); const Mids = ids.filter((id, i) => s7.grp[i] === 'm');
const w = {}; for (const id of Mids) { const s = A.sites.find(x => String(x.id) === id); w[s.ward] = (w[s.ward] || []).concat(s.town); }
console.log(`- M（grp が m）${Mids.length}か所の区 ${Object.keys(w).length}：` + Object.entries(w).map(([k, v]) => `${k} ${v.length}`).join('・'));
console.log(`- SUMMARY7 の towns と同じか：${JSON.stringify(Mids.map(id => A.sites.find(x => String(x.id) === id).town).sort()) === JSON.stringify([...s7.towns].sort())}`);
// kojo7 の検索の文に出る区
const q = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'research', 'searches', 'kojo7.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const wards = ['千代田', '足立', '荒川', '江東', '江戸川', '台東', '品川', '大田', '北区', '墨田', '葛飾', '板橋'];
const qs = q.map(o => o.query || o.q || JSON.stringify(o));
console.log(`- kojo7.jsonl の行 ${q.length}`);
for (const k of wards) console.log(`  - ${k}：${qs.filter(x => x.includes(k)).length}${qs.filter(x => x.includes(k)).length ? '（' + qs.filter(x => x.includes(k)).map(x => x.slice(0, 40)).join('／') + '）' : ''}`);
