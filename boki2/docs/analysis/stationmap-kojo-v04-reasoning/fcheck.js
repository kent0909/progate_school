// 論証の検査役（版0.4 の検査）：(f) 割り当てた駅と元の記録の最寄り駅が違う319か所が、人通りの倍率 F（段×距離×属性、libk3.js 93行）をどれだけ動かすか。
// 元の記録の最寄り駅が地図にあるとき、その駅の段と元の記録の歩きの距離の段で F を出し直し、今の F との比を数える（地図の作り直しはしない。式に当てるだけ）。
// 入力：js/data/tokyo23.js・out4/site-rec.json（nearest4.py の出力）・out4 の X1_KO2_*.draws.json（上位30%の候補地）。使い方：node fcheck.js > fcheck.md
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const t = fs.readFileSync(path.join(ROOT, 'js/data/tokyo23.js'), 'utf8');
const T = JSON.parse(t.slice(t.indexOf('SIM.tokyo23 = ') + 14).replace(/;\s*$/, '').replace(/;[^;]*$/, '').trim()) ;
const REC = JSON.parse(fs.readFileSync(path.join(__dirname, '../stationmap-kojo-draft/out4/site-rec.json'), 'utf8'));
const ST = Object.fromEntries(T.stations.map((s) => [s.id, s])); const BYNAME = {}; for (const s of T.stations) (BYNAME[s.name] = BYNAME[s.name] || []).push(s);
const tierV = { 1: 0.7, 2: 0.8, 3: 0.9, 4: 1.0, 5: 1.15, 6: 1.3, 8: 1.5 }; const dist = [1.15, 1.0, 0.8]; const di = (w) => (w <= 200 ? 0 : w <= 500 ? 1 : 2);
const rows = [];
for (const s of T.sites) { const r = REC[s.id]; if (!r || r.cls !== 'diff_in') continue;
  const near = BYNAME[r.near]; const tn = Math.max(...near.map((x) => x.tier)); const ta = ST[s.st].tier;
  const f0 = tierV[ta] * dist[di(s.walk)], f1 = tierV[tn] * dist[di(r.walkRec)];
  rows.push({ id: s.id, town: s.town, type: s.type, asg: ST[s.st].name, near: r.near, ta, tn, w0: s.walk, w1: r.walkRec, d0: di(s.walk), d1: di(r.walkRec), ratio: f1 / f0 }); }
const P = console.log; const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(p * (b.length - 1))]; };
P('# (f) 割り当てた駅と元の記録の最寄り駅の違いが、人通りの倍率 F をどれだけ動かすか（fcheck.js）\n');
P(`- 対象：元の記録の最寄り駅が地図にあり、割り当てた駅と違う ${rows.length} か所（nearest4.md の「違うが地図にある」）。地図にない49か所は数えない`);
P(`- 距離の段（〜200・〜500・501〜）が変わる：${rows.filter((r) => r.d0 !== r.d1).length}・駅の段が変わる：${rows.filter((r) => r.ta !== r.tn).length}・どちらかが変わる：${rows.filter((r) => r.d0 !== r.d1 || r.ta !== r.tn).length}`);
const rr = rows.map((r) => r.ratio);
P(`- F の比（元の記録で出し直した F ÷ 今の F）：10%点 ${q(rr, 0.1).toFixed(2)}・50%点 ${q(rr, 0.5).toFixed(2)}・90%点 ${q(rr, 0.9).toFixed(2)}・最小 ${Math.min(...rr).toFixed(2)}・最大 ${Math.max(...rr).toFixed(2)}`);
P(`- 比が 1.1 以上：${rr.filter((x) => x >= 1.1).length}・0.9 以下：${rr.filter((x) => x <= 0.9).length}・その間：${rr.filter((x) => x > 0.9 && x < 1.1).length}`);
P(`- 全981か所に対して、F が1割以上動く候補地の割合：${(100 * rr.filter((x) => x >= 1.1 || x <= 0.9).length / T.sites.length).toFixed(1)}%\n`);
P('## 属性ごと（F が1割以上動く数／違うが地図にある数）\n'); P('| 属性 | 違う・地図にある | 1.1以上 | 0.9以下 |'); P('|---|---|---|---|');
for (const ty of ['hanka', 'shogyo', 'office', 'shoten', 'jutaku', 'kojo']) { const a = rows.filter((r) => r.type === ty); P(`| ${ty} | ${a.length} | ${a.filter((r) => r.ratio >= 1.1).length} | ${a.filter((r) => r.ratio <= 0.9).length} |`); }
// 上位30%の候補地のうち、違う所
for (const s of ['s214', 's79']) { const dr = JSON.parse(fs.readFileSync(path.join(__dirname, `../stationmap-kojo-draft/out4/X1_KO2_${s}.draws.json`), 'utf8'));
  const m = dr.map((o) => ({ id: o.id, op: o.draws.reduce((a, d) => a + d.op, 0) / o.draws.length })).sort((a, b) => b.op - a.op); const top = m.slice(0, 294);
  const ids = new Set(rows.filter((r) => r.ratio >= 1.1 || r.ratio <= 0.9).map((r) => r.id)); const top10 = m.slice(0, 10);
  P(`\n- KO2・${s}・seed 6 の平均の利益の上位30%（294）のうち、F が1割以上動く候補地：${top.filter((x) => ids.has(x.id)).length}。上位10のうち：${top10.filter((x) => ids.has(x.id)).length}（${top10.filter((x) => ids.has(x.id)).map((x) => rows.find((r) => r.id === x.id)).map((r) => `${r.town}（${r.type}、${r.asg} 段${r.ta} ${r.w0}m → ${r.near} 段${r.tn} ${r.w1}m、比 ${r.ratio.toFixed(2)}）`).join('・')}）`); }
P('\n## 工場の行（違う12か所）\n'); P('| id | 町 | 割り当てた駅（段・歩き） | 元の最寄り駅（段・歩き） | F の比 |'); P('|---|---|---|---|---|');
for (const r of rows.filter((r) => r.type === 'kojo')) P(`| ${r.id} | ${r.town} | ${r.asg}（${r.ta}・${r.w0}） | ${r.near}（${r.tn}・${r.w1}） | ${r.ratio.toFixed(2)} |`);
