# allk7.js を out6/allk6.js から作る（元は書き換えない）。置き換えは下の R の5か所と、頭書き・SUMMARY7 の足しだけ。
# 使い方：python3 -I out7/mk-allk7.py（out7/allk7.js を書く）。違いは diff -u out6/allk6.js out7/allk7.js > out7/diff7.txt
import os
H = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(H, '..', 'out6', 'allk6.js'), encoding='utf8').read()
HEAD = '''// 版0.7 の試し（版0.7 の設計の担当、12/9）。元は ../out6/allk6.js（書き換えない。作り方は out7/mk-allk7.py、違いは out7/diff7.txt）。計画は ../PLAN.md 13章。
// 足したもの（どれも省けば allk6.js と同じ数。最後に SUMMARY7 の1行が増える。out7/repro7.txt で確かめる）：
//   over.mix.mJ:{w,only?,except?,rMin?} … M の5つの値（F 倍率・P 相場・X 客層・R 常連・C 暦）を住宅地へ w の割合で（検査役の allk6r.js の mJ と同じ式）。only／except で部分形、rMin で夜間人口 R≧rMin の M だけ（P3）
//   over.mix.lamM:{mode:'type'|'site'} … M の λ属性を 住宅地の λ属性×1.35/2.49（type）か ×その候補地の OSM 500m の数/2.49（site）に（P4）
//   SUMMARY7 … 並べ方 T（通し）・H（営業時間の良いほう）・A（M は値段3×時間3の良いほう、決定㉕）・B（A＋束：1,180円・量1.3倍、P5）ごとの 4本・⑬・⑬'・⑪5・属性ごとの数・黒字の数、Afix、全候補地の上位30%の世界の数（暗記の基準）
'''
R = [
 # 1 mJ（kOfM の m8c の行のあと）
 ("  if (MX.mA) { r.Fmul = MX.mA.a / P.attr.kojo; }",
  "  if (MX.mJ && !(MX.mJ.rMin != null && (!mm || mm.R == null || mm.R < MX.mJ.rMin))) { const all5 = ['F', 'P', 'X', 'R', 'C']; const keys = MX.mJ.only || (MX.mJ.except ? all5.filter((k0) => !MX.mJ.except.includes(k0)) : all5); const w = MX.mJ.w, has = (k0) => keys.includes(k0); // 版0.7：mJ（PLAN 13.3）\n"
  "    if (has('F')) r.Fmul = (P.attr.kojo + (P.attr.jutaku - P.attr.kojo) * w) / P.attr.kojo; if (has('P')) Po.pRef = { ...P.pRef, kojo: P.pRef.kojo + (P.pRef.jutaku - P.pRef.kojo) * w }; if (has('X')) Po.mix = { ...P.mix, kojo: blend(P.mix.kojo, P.mix.jutaku, w) };\n"
  "    if (has('R')) { const b0 = blend({ a: P.ret.kojo[0], b: P.ret.kojo[1] }, { a: P.ret.jutaku[0], b: P.ret.jutaku[1] }, w); Po.ret = { ...P.ret, kojo: [b0.a, b0.b] }; } if (has('C') && w >= 0.5) Po.cal = { ...P.cal, kojo: P.cal.jutaku }; }\n"
  "  if (MX.lamM) r.lamAttrK = P.lamAttr.jutaku * (MX.lamM.mode === 'site' ? ((mm && mm.osm500) || 0) / 2.49 : 1.35 / 2.49); // 版0.7：P4\n"
  "  if (MX.mA) { r.Fmul = MX.mA.a / P.attr.kojo; }"),
 # 2 λ の差し替えの道具（kOfX の定義のあと）
 ("const kOfX = kOfM;\n", "const kOfX = kOfM;\nconst Plam = (kx) => (kx.lamAttrK == null ? P : { ...P, lamAttr: { ...P.lamAttr, kojo: kx.lamAttrK } }); // 版0.7：P4（M の λ だけ）\n"),
 # 3 較正の medAt
 ("const kx = kOfX(s, Pref); const riv = L.drawRivals(s, 7000 + i * 101 + k, P, kx.voidSite);",
  "const kx = kOfX(s, Pref); const lamK = kx.lamAttrK == null ? lam : L.lamOf(s, Plam(kx)); const riv = L.drawRivals(s, 7000 + i * 101 + k, Plam(kx), kx.voidSite);"),
 ("Pabs: Pref * F * (kx.Fmul || 1) * L.signalMul(riv.length, lam, P), decayHit: dec0(s), rivals: riv, eps: cal.eps, rent: L.rentOf(s, P, P.rentSpread ? u : 0) * (kx.rentMul || 1), P: { ...P, ...(kx.Pover || {}), noise: false }, lam, L: Ls,",
  "Pabs: Pref * F * (kx.Fmul || 1) * L.signalMul(riv.length, lamK, P), decayHit: dec0(s), rivals: riv, eps: cal.eps, rent: L.rentOf(s, P, P.rentSpread ? u : 0) * (kx.rentMul || 1), P: { ...P, ...(kx.Pover || {}), noise: false }, lam: lamK, L: Ls,"),
 # 4 本の計算の λ
 ("const s = L.sites[i], kx0 = kOfX(s, cal.Pref), F = L.Fsite(s, P) * (kx0.Fmul || 1) * playMul[i], lam = L.lamOf(s, P), Ls = L.Lof(s, P), draws = [];",
  "const s = L.sites[i], kx0 = kOfX(s, cal.Pref), F = L.Fsite(s, P) * (kx0.Fmul || 1) * playMul[i], lam = L.lamOf(s, Plam(kx0)), Ls = L.Lof(s, P), draws = [];"),
 ("const riv = L.drawRivals(s, 7000 + i * 101 + k, P, kx.voidSite);\n    const u = (L.D.rng(5000 + i * 37 + k)() * 2 - 1);",
  "const riv = L.drawRivals(s, 7000 + i * 101 + k, Plam(kx), kx.voidSite);\n    const u = (L.D.rng(5000 + i * 37 + k)() * 2 - 1);"),
 # 5 打ち手 A・束 B（M だけ。毎回数える）
 ("    let p2 = null;",
  "    let aA = null, aB = null, aV = null; if (Mset.has(s.id)) { const vs = [y.thru, y.lunch, y.night]; for (const pr of [750, 950]) { const ya = L.runSite({ ...base, P: { ...base.P, myPrice: pr } }); vs.push(ya.thru, ya.lunch, ya.night); } // 版0.7：A＝9通り（決定㉕）\n"
  "      const yb = L.runSite({ ...base, P: { ...base.P, myPrice: BUN.pEff } }); const add = (n) => (BUN.price - BUN.pEff - BUN.cost) * n * 26 * 12; // 版0.7：B＝束（客には 1,180÷1.3 円の一杯、売上は 1,180円、材料 +90円/杯）\n"
  "      const vb = [yb.thru + add(yb.N), yb.lunch + add(yb.NL), yb.night === -Infinity ? -Infinity : yb.night + add(yb.NN)]; aA = Math.max(...vs); aB = Math.max(aA, ...vb); aV = vs.concat(vb).map((x) => Math.round(x)); }\n"
  "    let p2 = null;"),
 ("...(act != null ? { act } : {}) });", "...(act != null ? { act } : {}), ...(aA != null ? { aA, aB, aV } : {}) });"),
 ("const ACT = over.act || null;\n", "const ACT = over.act || null;\nconst BUN = { price: 1180, pEff: 1180 / 1.3, cost: 90 }; // 版0.7：P5 の束（PLAN 13.3。PLAN-after 13.A）\n"),
]
for a, b in R:
  assert src.count(a) == 1, a[:60]
  src = src.replace(a, b)
S7 = r'''
// ---- 版0.7（PLAN.md 13.1）：SUMMARY7。並べ方 T・H・A・B ごとの 4本・⑬・⑬'・⑪5・属性・黒字、Afix、暗記の基準の材料 ----
{ const nT7 = Math.round(0.3 * out.length), ATTR7 = ['kojo', 'shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
  const Mo7 = out.filter((o) => Mset.has(o.id)), Ko7 = out.filter((o) => o.type === 'kojo'), Wo7 = Ko7.filter((o) => KS.R1.has(o.id));
  const Wof7 = (o) => (KM[o.id] ? KM[o.id].W : 0), b3 = (d) => Math.max(d.op, d.lunch, d.night);
  const P3s = MX && MX.mJ && MX.mJ.rMin != null ? new Set(Mo7.filter((o) => KM[o.id] && KM[o.id].R != null && KM[o.id].R >= MX.mJ.rMin).map((o) => o.id)) : null;
  const V7 = { T: (d) => d.op, H: b3, A: (d) => (d.aA != null ? d.aA : b3(d)), B: (d) => (d.aB != null ? d.aB : b3(d)) };
  const nAt = {}; for (const t of ATTR7) nAt[t] = out.filter((o) => o.type === t).length;
  const read = {};
  for (const [rk, f] of Object.entries(V7)) {
    const mv = out.map((o) => ({ o, v: mean(o.draws.map(f)) })).sort((a, b) => b.v - a.v); const top = new Set(mv.slice(0, nT7).map((x) => x.o.id)); const val = new Map(mv.map((x) => [x.o.id, x.v]));
    const mT = Mo7.filter((o) => top.has(o.id)); const h2 = { F: [0, 0], W: [0, 0] }; const c13 = []; let z0 = 0;
    for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k], v: f(o.draws[k]) })).sort((a, b) => b.v - a.v); const t30 = new Set(w.slice(0, nT7).map((x) => x.o.id));
      const wm = w.filter((x) => Mset.has(x.o.id)); const best2 = wm.slice(0, 2).filter((x) => t30.has(x.o.id)).length;
      h2.F[0] += wm.slice().sort((a, b) => b.o.F - a.o.F).slice(0, 2).filter((x) => t30.has(x.o.id)).length; h2.F[1] += best2;
      h2.W[0] += wm.slice().sort((a, b) => Wof7(b.o) - Wof7(a.o)).slice(0, 2).filter((x) => t30.has(x.o.id)).length; h2.W[1] += best2;
      const t50 = w.slice(0, 50); c13.push(t50.filter((x) => x.d.n >= 1).length); z0 += t50.filter((x) => x.d.n === 0).length; }
    const c11 = Object.fromEntries(ATTR7.map((t) => [t, out.filter((o) => o.type === t && top.has(o.id)).length]));
    const ok5 = ATTR7.filter((t) => t !== 'kojo').every((t) => c11[t] >= Math.max(2, Math.ceil(0.1 * nAt[t])));
    const H2raw = { F: h2.F[1] ? h2.F[0] / h2.F[1] : null, W: h2.W[1] ? h2.W[0] / h2.W[1] : null };
    const mid7 = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : null; };
    read[rk] = { kTop: Ko7.filter((o) => top.has(o.id)).length, mTop: mT.length, mNames: mT.map((o) => o.town), kPos: Ko7.filter((o) => val.get(o.id) > 0).length, mPos: Mo7.filter((o) => val.get(o.id) > 0).length,
      wTop: Wo7.filter((o) => top.has(o.id)).length, H2raw, c13, lift: +((z0 / K / 50) / Math.max(1e-9, pool.filter((d) => d.n === 0).length / pool.length)).toFixed(4), c11, ok5,
      mMed: Math.round(mid7(Mo7.map((o) => val.get(o.id))) / 1e4), wMed: Wo7.length ? Math.round(mid7(Wo7.map((o) => val.get(o.id))) / 1e4) : null, allMed: Math.round(mid7(out.map((o) => val.get(o.id))) / 1e4), topLine: Math.round(mv[nT7 - 1].v / 1e4),
      p3: P3s ? { n: P3s.size, top: mT.filter((o) => P3s.has(o.id)).length, restN: Mo7.length - P3s.size, restTop: mT.filter((o) => !P3s.has(o.id)).length } : null }; }
  // Afix：M は9通りのうち平均のいちばん良い1つ（全部の世界で同じ）、ほかは H
  const fix = new Map(Mo7.map((o) => { const n = o.draws[0].aV ? 9 : 0; let bi = 0, bv = -Infinity; for (let j = 0; j < n; j++) { const m0 = mean(o.draws.map((d) => d.aV[j])); if (m0 > bv) { bv = m0; bi = j; } } return [o.id, n ? bv : mean(o.draws.map(b3))]; }));
  const mvF = out.map((o) => ({ o, v: fix.has(o.id) ? fix.get(o.id) : mean(o.draws.map(b3)) })).sort((a, b) => b.v - a.v); const topF = new Set(mvF.slice(0, nT7).map((x) => x.o.id));
  const afix = { mTop: Mo7.filter((o) => topF.has(o.id)).length, mNames: Mo7.filter((o) => topF.has(o.id)).map((o) => o.town) };
  // 暗記の基準の材料：T の並べ方で、全候補地の「上位30%に入った世界の数」（0〜K を 0-9a-z の1字）と群（m＝M・w＝湾岸・ほかは属性の頭文字。kojo で M でも湾岸でもない所は k）
  const cnt7 = new Map(out.map((o) => [o.id, 0])); for (let k = 0; k < K; k++) { const w = out.map((o) => ({ id: o.id, v: o.draws[k].op })).sort((a, b) => b.v - a.v); for (const x of w.slice(0, nT7)) cnt7.set(x.id, cnt7.get(x.id) + 1); }
  const g7 = (o) => (Mset.has(o.id) ? 'm' : KS.R1.has(o.id) ? 'w' : o.type === 'kojo' ? 'k' : { shogyo: 's', shoten: 't', jutaku: 'j', office: 'o', hanka: 'h' }[o.type]);
  console.log('SUMMARY7 ' + JSON.stringify({ over, SO, K, Pref: cal.Pref, read, afix, top30: out.map((o) => cnt7.get(o.id).toString(36)).join(''), grp: out.map(g7).join(''), ids: out.map((o) => o.id).join(','), towns: Mo7.map((o) => o.town) })); }
'''
anchor = "if (process.env.SAVE6) require('fs').writeFileSync"
assert src.count(anchor) == 1
src = src.replace(anchor, S7 + anchor)
open(os.path.join(H, 'allk7.js'), 'w', encoding='utf8').write(HEAD + src)
