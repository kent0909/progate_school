// 版0.5（12/8、設計の担当）：湾岸でない工場（R1 に入らない kojo、今の地図で18か所）が、KO2 でなぜ上位30%の線に届かないかを、1か所ずつ分ける台本。
// 仕組みの案を選ぶ前に回す（依頼 B「負けの内訳。これなしに仕組みを選ばない」）。試しの台本 ../out4/allk4.js と同じ式（runSite・kOf）を、18か所だけに当てる。
// 地図全体の較正 P_ref・eps と上位30%の線は、out4 の同じ列（P_KO2_<段の比>_so<seed>）の出力から読む（全候補地を回し直さない）。
// 使い方：DAYNULL1=1 node loss5.js <span: s214|s45|s65|s79> <seed>  → JSON を1行（LOSS5 ...）
// 反実仮想（1つずつ。ほかは KO2 のまま）：
//   base   … KO2 のまま（out4 の候補地ごとの利益と同じになるはず＝確かめ）
//   noComp … 開店の前のライバル0軒・開店のあとの参入なし（競合の分）
//   noK3   … K3（広い店：席と人 ×1.32・家賃 ×1.32）を外す（広い店の分）
//   rentFl … 坪の家賃を下限（P.floor 13,000円）に（家賃の分の上の端。K3 の ×1.32 は残す）
//   noCap  … 席と人の上限を ×3（家賃は KO2 のまま）（上限で売り逃した分）
//   noSplit… 昼と夜を分けずに1つの世界（上限70を昼夜で取り合う形。split＝false）（昼夜の上限の分け方の分）
//   asJut  … 属性を住宅地として扱う（人通りの属性の倍率 0.6→0.8、客層・暦・相場の値段・常連の倍率を住宅地の表に。ライバルのくじは同じ）（「工場」の札の分）
//   （asJut の内訳）jF … 人通りの属性の倍率だけ 0.6→0.8／jPref … 相場の値段だけ 800→850 円（自店は850円）／jMix … 客層の混ざりと暦だけ住宅地の表に／jRet … 常連の倍率だけ住宅地の表に
//   need   … 潜在客（昼と夜の両方）に掛けて、12の世界の平均の利益が線に届く倍率（二分法、1〜8）
const fs = require('fs'), path = require('path');
const L = require('../libk3.js');
const KD = require('../kojodata3.js');
const [span, seedS] = process.argv.slice(2); const SO = +seedS, K = 12;
if (process.env.DAYNULL1) for (const s0 of L.sites) if (s0.dayFilled && s0.type === 'kojo') s0.day = 1;
const tierSpan = { s214: null, s45: 4.5, s65: 6.5, s79: 7.9 }[span];
const over = { lamMul: 1, entryDelay: 2, calMode: 'map', whiteSpace: 1, kojo: { set: 'R1', K1: { mC: 1.93, c: 0.27 }, void: { e: 0.5 }, big: 1.32, night: 0.5 } };
if (tierSpan) over.tierSpan = tierSpan;
const P = L.params(over);
if (over.tierSpan) { const keys = [1, 2, 3, 4, 5, 6, 8], d0 = L.DEF.tier, span0 = Math.log(d0[8] / d0[1]);
  P.tier = Object.fromEntries(keys.map((k) => [k, d0[1] * Math.pow(over.tierSpan, Math.log(d0[k] / d0[1]) / span0)])); }
const src = fs.readFileSync(path.join(__dirname, `../out4/P_KO2_${span}_so${SO}.txt`), 'utf8');
const Pref = +src.match(/P_ref\(F=1\)=([\d.]+)/)[1], eps = +src.match(/eps=([\d.]+)/)[1];
const S3 = JSON.parse(src.split('\n').find((l) => l.startsWith('SUMMARY3 ')).slice(9));
const line = S3.topLine; // 万円（上位30%の線、丸めた値）
const perSiteOut = {}; src.split('\n').find((l) => l.startsWith('工場の候補地ごと')).split('：')[1].split('｜').forEach((t) => { const m = t.match(/^(.+?)\[(\w+)\] (-?\d+)万/); if (m) perSiteOut[m[1]] = +m[3]; });
const KJ = over.kojo, KM = KD.load(L.T), KS = KD.typeSets(L.T, KM, {});
const npinsOf = {}; for (const s0 of L.sites) npinsOf[s0.st] = (npinsOf[s0.st] || 0) + 1;
const byStation = {}; for (const s0 of L.sites) (byStation[s0.st] = byStation[s0.st] || []).push(s0);
const decayOf = (s) => { const a = byStation[s.st], d0 = P.d0 || 0.4; return a.reduce((t, q) => t + Math.exp(-Math.hypot(q.x - s.x, q.y - s.y) / d0), 0) / a.length; };
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
const res = [];
for (let i = 0; i < L.sites.length; i++) {
  const s = L.sites[i]; if (s.type !== 'kojo' || KS.R1.has(s.id)) continue;
  const F = L.Fsite(s, P), lam = L.lamOf(s, P), Ls = L.Lof(s, P);
  const runs = { base: [], noComp: [], noK3: [], rentFl: [], noCap: [], noSplit: [], asJut: [], jF: [], jPref: [], jMix: [], jRet: [] };
  const PjPref = { ...P, pRef: { ...P.pRef, kojo: P.pRef.jutaku } }, PjMix = { ...P, mix: { ...P.mix, kojo: P.mix.jutaku }, cal: { ...P.cal, kojo: P.cal.jutaku } }, PjRet = { ...P, ret: { ...P.ret, kojo: P.ret.jutaku } }; const det = [];
  const mk = (k, mod) => { // mod：上書き
    const riv = mod.noComp ? [] : L.drawRivals(s, 7000 + i * 101 + k, P, false); // K2 は湾岸だけ（この18か所には効かない）
    const u = (L.D.rng(5000 + i * 37 + k)() * 2 - 1); const rent0 = L.rentOf(s, P, P.rentSpread ? u : 0);
    const rentPT = mod.rentFl ? P.floor * (1 + P.rentSpread * u) : rent0;
    const capMul = mod.noK3 ? 1 : KJ.big;
    const attr = mod.asJut ? 'jutaku' : s.type; const Fx = (mod.asJut || mod.jF) ? F / P.attr.kojo * P.attr.jutaku : F;
    const base = { attr, Pabs: Pref * Fx * L.signalMul(riv.length, lam, P) * (mod.dm || 1), decayHit: decayOf(s), rivals: riv, eps, rent: rentPT, P: mod.P || P, lam, L: Ls, entrySeed: 3000 + i * 53 + k, npins: npinsOf[s.st], noiseSeed: i * 1000 + k * 37, capMul };
    if (mod.noComp) base.entryMul = 0;
    if (mod.noCap) { base.capMul = capMul * 3; base.rent = rentPT / 3; } // runSite は家賃に capMul を掛けるので、家賃は元のまま
    return L.runSite(base); };
  for (let k = SO; k < SO + K; k++) {
    const y = mk(k, {}); runs.base.push(y.thru);
    det.push({ demL: y.demL, demN: y.demN, NL: y.NL, NN: y.NN, n0: y.n0, end: y.rivalsEnd, lost: y.dem - y.N });
    runs.noComp.push(mk(k, { noComp: 1 }).thru); runs.noK3.push(mk(k, { noK3: 1 }).thru); runs.rentFl.push(mk(k, { rentFl: 1 }).thru);
    runs.noCap.push(mk(k, { noCap: 1 }).thru); runs.noSplit.push(mk(k, { P: { ...P, split: false } }).thru); runs.asJut.push(mk(k, { asJut: 1 }).thru);
    runs.jF.push(mk(k, { jF: 1 }).thru); runs.jPref.push(mk(k, { P: PjPref }).thru); runs.jMix.push(mk(k, { P: PjMix }).thru); runs.jRet.push(mk(k, { P: PjRet }).thru);
  }
  const opAt = (dm) => mean(Array.from({ length: K }, (_, j) => mk(SO + j, { dm }).thru));
  let need = null; { let lo = 1, hi = 8; if (opAt(hi) / 1e4 < line) need = '>8'; else { for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; if (opAt(m) / 1e4 >= line) hi = m; else lo = m; } need = +hi.toFixed(2); } }
  const M = KM[s.id] || {}; const m = (k) => Math.round(mean(runs[k]) / 1e4);
  const rentBase = L.rentOf(s, P, 0);
  res.push({ id: s.id, town: s.town, st: s.stName, tier: s.tier, walk: s.walk, zone: s.zone, day: +s.day.toFixed(2), food: s.food, W: M.W, R: M.R, eat: M.eat, kind: KM[s.id] ? (M.W >= 10000 ? 'office' : 'mix') : 'nomesh',
    F: +F.toFixed(3), L: +Ls.toFixed(2), lam: +lam.toFixed(2), rentPT: Math.round(rentBase), op: m('base'), opOut: perSiteOut[s.town], line,
    demL: +mean(det.map((d) => d.demL)).toFixed(1), demN: +mean(det.map((d) => d.demN)).toFixed(1), NL: +mean(det.map((d) => d.NL)).toFixed(1), NN: +mean(det.map((d) => d.NN)).toFixed(1), lost: +mean(det.map((d) => d.lost)).toFixed(1),
    n0: +mean(det.map((d) => d.n0)).toFixed(2), end: +mean(det.map((d) => d.end)).toFixed(2),
    d: { noComp: m('noComp') - m('base'), noK3: m('noK3') - m('base'), rentFl: m('rentFl') - m('base'), noCap: m('noCap') - m('base'), noSplit: m('noSplit') - m('base'), asJut: m('asJut') - m('base'), jF: m('jF') - m('base'), jPref: m('jPref') - m('base'), jMix: m('jMix') - m('base'), jRet: m('jRet') - m('base') }, need });
}
console.log('LOSS5 ' + JSON.stringify({ span, SO, Pref, eps, line, sites: res }));
