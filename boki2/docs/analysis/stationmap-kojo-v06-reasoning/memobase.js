// 論証の検査役（版0.6 の検査、12/9）。暗記の形（設計書 0v6.0 の8）は M だけのことか、地図全体のことか。
// draft/out6/cache の KO2 の保存（全981か所×12の世界の利益。SAVE6）を読み、属性ごとに PLAN.md 12.9 の (i) と同じ測り方で
// 「seed 6 で上位30%の世界が多い2か所を覚え、seed 18〜54 で選んだときの当たり」と「その属性を無作為に1つ選んだ当たり」を出す。
// 上位30%＝その世界の利益（op）の順で 981 のうち round(0.3×981)＝294 まで（allk5.js の SUMMARY5 と同じ）。使い方：node memobase.js > memobase.md
const fs = require('fs'); const path = require('path');
const C = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out6', 'cache'); const D6 = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out6');
const SPANS = ['s214', 's45', 's65', 's79']; const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' }; const SEEDS = [6, 18, 30, 42, 54];
const tag = (txt, t) => { const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const out = []; const P = (x) => out.push(x);
P('# 暗記の形は M だけか（台本 `memobase.js`。KO2 の保存＝仕組みを足す前の地図。PLAN.md 12.9 の (i) と同じ測り方を属性ごとに）');
P('');
for (const [mapNm, pre] of [['元の地図', 'S_KO2'], ['駅を直した地図', 'C5_KO2']]) {
  P(`## ${mapNm}（${pre}）`);
  P('| 段の比 | 群（か所） | 覚えた2か所（seed 6） | 覚えた2か所の当たり（seed 18〜54 の平均） | 無作為に1つ選んだ当たり | 差 |');
  P('|---|---|---|---|---|---|');
  for (const s of SPANS) {
    const txt = fs.readFileSync(path.join(D6, `${pre}_${s}_so6.txt`), 'utf8'); const s3 = tag(txt, 'SUMMARY3'), s5 = tag(txt, 'SUMMARY5');
    const W = new Set(s3.wSites.map((o) => o.town)); const Mn = new Set(s5.mSites.map((o) => o.town));
    const grpOf = (o) => (o.type === 'kojo' ? (W.has(o.town) ? '湾岸（R1）' : (Mn.has(o.town) ? 'M（湾岸でない工場）' : 'kojo?')) : o.type);
    const per = {}; // seed → id → 上位30%に入った世界の数
    const nIn = {}; const grpN = {}; let ids = null; const nm = {};
    for (const so of SEEDS) { const cc = JSON.parse(fs.readFileSync(path.join(C, `${pre}_${s}_so${so}.json`), 'utf8')); const O = cc.out; const nTop = Math.round(0.3 * O.length);
      per[so] = {}; for (const o of O) { per[so][o.id] = 0; nm[o.id] = `${o.town}`; }
      const K = O[0].draws.length; const g = {}; for (const o of O) g[o.id] = grpOf(o); ids = g;
      for (let k = 0; k < K; k++) { const w = O.map((o) => ({ id: o.id, op: o.draws[k].op })).sort((a, b) => b.op - a.op); for (const x of w.slice(0, nTop)) per[so][x.id]++; }
      if (so !== 6) for (const o of O) { const gg = g[o.id]; nIn[gg] = nIn[gg] || [0, 0]; nIn[gg][0] += per[so][o.id]; nIn[gg][1] += K; }
      if (so === 6) for (const o of O) grpN[g[o.id]] = (grpN[g[o.id]] || 0) + 1;
      per[so].K = K; }
    for (const gg of Object.keys(grpN).sort()) {
      const mem = Object.keys(ids).filter((id) => ids[id] === gg).sort((a, b) => per[6][b] - per[6][a]).slice(0, 2);
      const hits = SEEDS.slice(1).map((so) => (per[so][mem[0]] + (mem[1] ? per[so][mem[1]] : 0)) / ((mem.length) * per[so].K));
      const hit = 100 * hits.reduce((t, x) => t + x, 0) / hits.length; const rnd = 100 * nIn[gg][0] / nIn[gg][1];
      P(`| ${SPANL[s]} | ${gg}（${grpN[gg]}） | ${mem.map((id) => nm[id]).join('・')} | ${hit.toFixed(0)}% | ${rnd.toFixed(0)}% | ${(hit - rnd).toFixed(0)} |`); }
  }
  P('');
}
P('- 読み：覚えた2か所の当たりが無作為より大きく高いのが M だけなら、暗記は M の仕組みの性質。どの属性でも同じなら、地図（候補地の値が遊ぶたびに変わらない）の性質。');
process.stdout.write(out.join('\n') + '\n');
