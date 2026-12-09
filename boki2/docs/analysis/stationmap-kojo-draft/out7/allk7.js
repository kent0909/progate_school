// 版0.7 の試し（版0.7 の設計の担当、12/9）。元は ../out6/allk6.js（書き換えない。作り方は out7/mk-allk7.py、違いは out7/diff7.txt）。計画は ../PLAN.md 13章。
// 足したもの（どれも省けば allk6.js と同じ数。最後に SUMMARY7 の1行が増える。out7/repro7.txt で確かめる）：
//   over.mix.mJ:{w,only?,except?,rMin?} … M の5つの値（F 倍率・P 相場・X 客層・R 常連・C 暦）を住宅地へ w の割合で（検査役の allk6r.js の mJ と同じ式）。only／except で部分形、rMin で夜間人口 R≧rMin の M だけ（P3）
//   over.mix.lamM:{mode:'type'|'site'} … M の λ属性を 住宅地の λ属性×1.35/2.49（type）か ×その候補地の OSM 500m の数/2.49（site）に（P4）
//   SUMMARY7 … 並べ方 T（通し）・H（営業時間の良いほう）・A（M は値段3×時間3の良いほう、決定㉕）・B（A＋束：1,180円・量1.3倍、P5）ごとの 4本・⑬・⑬'・⑪5・属性ごとの数・黒字の数、Afix、全候補地の上位30%の世界の数（暗記の基準）
// 版0.6 の試し（版0.6 の設計の担当、12/8）。元は ../out5/allk5.js（書き換えない）。libk は ../out5/libk5.js をそのまま読む（写さない・書き換えない）。
// 足したのは PLAN.md 12章の切り替えだけ。どれも省けば allk5.js と同じ出力（最後に SUMMARY6 の1行が増えるだけ。out6/repro6.txt で確かめる）：
//   over.mix.m8c:{k}          … m8 の連続の式（暦も (1−ω):ω で混ぜる。PLAN 12.3）
//   over.mix.m8:{k,dayMax}    … m8 を day≦dayMax の M にだけ（条件つき。PLAN 12.6）
//   over.mix.m2:{b,wMin}      … m2 を働き手 W≧wMin の M にだけ（条件つき）
//   over.mix.m7:{e,osmMax}    … m7 を 500m のラーメン店（OSM）が osmMax 以下の M にだけ（条件つき）
//   over.mix.m4f:{}           … M の家賃の下限（13,000円/坪）を外す（地価の式のまま。PLAN 12.6）
//   over.mix.mRent:{byId}     … M の家賃を資料の値（円/坪、候補地ごと）に置き換える（PLAN 12.8）
//   over.mix.mA:{a}           … M の人通りの属性の倍率を a に置き換える（資料の値。PLAN 12.8）
//   over.act:{prices:[..]}    … M の店だけ、値段も選ぶ（営業時間と合わせて良いほう）。上限の見方（PLAN 12.6）
//   over.play:{sigma}         … 遊ぶたびに変わる人通り（全候補地の F に exp(σz−σ²/2)、z は seed のずらし SO から。PLAN 12.6）
//   環境 CALFIX=<json>       … 地図全体の較正をせず、P_ref をそのファイルの値に固定する（J1。PLAN 12.7）
//   環境 CACHE=<json>        … CALFIX と組で、M でない候補地の結果を KO2 の同じ列の保存から読む（同じ P_ref・同じ置き値なら同じ数。out6/cachecheck.txt で確かめる）
//   環境 SAVE6=<json>        … 上の CACHE に使う保存（P_ref の正確な値・over・SO・K・全候補地の draws）を書く
// 版0.5 の試し（設計の担当、12/8）。元は ../out4/allk4.js（書き換えない）。変えたのは PLAN.md 11.2 の所だけ：require を ./libk5.js に、over.mix（湾岸でない工場 M に効く案 m1〜m10）の切り替え、
// SUMMARY5 の行（⑪k を線3で・⑪m・H1m・H2m・H1w と報告。PLAN.md 11.1）。over.mix を省けば allk4.js と同じ数（out5/repro.txt で確かめる）。
// over.mix の形：{ m1:{mC}, m2:{b}, m3:{r}, m4:{r}, m5:{s}, m6:{w}, m7:{e}, m8:{k}, m9:{k}, m10:{ret:[retain,churn]} }
// 人通りの倍率 F は、m8・m9 の倍率を掛けたあとの値を候補地の F として持つ（⑥・H2m の「人通りの順」もこの F）。
// 版0.4 の試し（直しの担当、12/4）。元は allk3.js（書き換えない）。変えたのは PLAN.md 10.3 の3つだけ：require の場所、over.kojo.cut で R1 の線を動かす1か所（論証の検査役の allk3r.js と同じ）、最後の SUMMARY4 の行（合否の線を持たない報告）。
// 版0.3 の試し（戦略構想、11/25）。元は allk2.js（書き換えない）。変えたのは：require を libk3.js・kojodata3.js に（TOKYO23 で地図を差し替えられる）、メッシュのない kojo の候補地を型に入れない2行、湾岸の種類の報告（⑪w・H1w・H2w・H3w・暗記の当たり・SUMMARY3 の行）。線は PLAN.md 9章（この台本と out3/ より前に書いた）。省いた地図では allk2.js と同じ数（SUMMARY の行が同じ）。
// 工場の仕組みの回し直し（戦略構想、11/17）。論証の検査役の ../stationmap-kojo-reasoning/allk-r.js を、require の場所だけ変えて写したもの（PLAN.md 7.2）。
// 論証の検査役（11/17）が ../stationmap-kojo-draft/allk.js を写して足した台本。元の台本は書き換えない。
// 足したのは環境変数2つだけ（省けば元と同じ数）：
//   DAYNULL1=1 … day が null の工場の候補地（新木場4・有明3）の day を、属性の中央値でなく 1（住む人なし）で埋める
//   KTFLAT=1  … K1 の働き手の項 P_w の段の倍率 T を、その候補地の段でなく R1 の7か所の T の平均に置く（働き手の数は駅の大きさに依らない、という読み）
//   P2ALL=1   … 全候補地・全くじでパート2人の通しの利益も回し、「パート1人と2人の良いほう」で並べた上位30%に入る工場の数を出す（⑧の p2 とは別の欄）
// 工場の仕組みの試し（戦略構想、11/17）。元は ../stationmap-v072-draft/all72.js（書き換えない）。正本ではない。計画と線は PLAN.md（この台本より前に書いた）。
// 足したもの：over.kojo（PLAN.md 2章の K1〜K7 の切り替え。省けば all72.js と同じ数）、⑤の中央値、工場の検査 ⑪k・H1・H2・H3（PLAN.md 3.1）、型ごとの報告、壊れの比べに使う判定の組 passB（PLAN.md 3.2）。
// over.kojo の形：{ set:'R1'|'R4'|'R3'|'R2', K1:{mC,c}, void:{e}, big:s, night:n, ret:[retain,churn] }
// 数字の論証の本体：版0.6 の 4章の置き値を、いまの world.js の式で全981候補地に当て、6章の検査①〜⑨（⑩と効きの向きは dir6.js）を出す。
// 版0.5 の all5.js（../stationmap-v05-reasoning/）を写して、版0.6 の仕組み（成功で寄ってくる参入・候補地ごとの L・時間で数える閉めて減る費用・⑤を3年目で数える）を入れた。
// 平均の店（850円・パート1人・地図のみ・宣伝なし・通し）を36か月。月の中は期待値（週の揺れ・札・行事なし）。乱数で引くのは
// ライバルのくじ（軒数・型・昼だけ）・家賃のばらつき・開店のあとの参入。'{"noise":true}' で週の揺れも入れる。くじは候補地ごとに K 回。
// 使い方：node all6.js [K] [置き値の上書きの JSON]   例：node all6.js 6 '{"b":0.4}'
// 環境変数：SAVE＝くじごとの結果を JSON で書くパス。PARTS2=0 で検査⑧を省く。SEEDOFF＝くじの seed をずらす（K を増やした確かめ用）。
// 版0.7.1 の試しの写し（戦略構想・管理、11/10）。元は ../stationmap-v06-reasoning/all6r.js。足したもの：lib71.js の切り替え（decay の効き・demandSignal）と、
// 検査 ⑪（属性ごと）・⑫（段ごと・需要の逆転）・⑬（上位50で開店の前に1軒以上）・⑭（赤字のくじ）、⑥ に「属性Xだけ」の6本。線は PLAN.md 2章（回す前に書いた）。
// 版0.7.2 の試し（11/10）。元は ../stationmap-v071-draft/all71.js。足したもの：calMode 'map'（地図全体の較正）、⑤の2つの量、直しの案 ⑪'・⑫a'・⑬'・⑥'（後づけ。PLAN.md 2章）、段×開店の前の軒数の利益の中央値。
const L = require('../out5/libk5.js');
const KD = require('../kojodata3.js');
const K = +(process.argv[2] || 6); const over = JSON.parse(process.argv[3] || '{}');
const SO = +(process.env.SEEDOFF || 0);
if (process.env.DAYNULL1) for (const s0 of L.sites) if (s0.dayFilled && s0.type === 'kojo') s0.day = 1;
const P = L.params(over);
if (over.tierSpan) { // 段1を据え置き、段8＝段1×tierSpan、間は初めの置き値の対数の割合のまま並べ直す（4.1 の探してよい幅：1.6〜3.0倍）
  const keys = [1, 2, 3, 4, 5, 6, 8], d0 = L.DEF.tier, span0 = Math.log(d0[8] / d0[1]);
  P.tier = Object.fromEntries(keys.map((k) => [k, d0[1] * Math.pow(over.tierSpan, Math.log(d0[k] / d0[1]) / span0)])); }
if (over.distSpan) { const m = Math.sqrt(over.distSpan / (1.15 / 0.8)); P.dist = [1.15 * m, 1.0, 0.8 / m]; } // 近い所÷遠い所（幅 1.2〜1.6）。初めの比 1.4375 からの開きを近い・遠いに半分ずつ
// ---- 工場の仕組み（PLAN.md 2章）----
const KJ = over.kojo || null; const KM = KD.load(L.T); const KS = KD.typeSets(L.T, KM, (over.kojo && over.kojo.cut) || {});
const kSet = KJ ? KS[KJ.set || 'R1'] : new Set();
const kOf = (s, Pref) => { // その候補地の仕組みの量：addL・addN・capMul・retOver・entryMul・voidSite
  const r = {}; if (!KJ || s.type !== 'kojo') return r;
  const inSet = kSet.has(s.id) && !!KM[s.id], m = KM[s.id];
  if (KJ.big) { r.capMul = KJ.big; }
  if (!inSet) return r;
  const wday = (KJ.set === 'R2') ? (s.dayFilled ? 1 : s.day) : 1; // R2：分けずに day の重み（day なしは1）
  if (KJ.K1) { const mC = KJ.K1.mC, c = KJ.K1.c; const T_ = process.env.KTFLAT ? ((a0) => a0.reduce((t0, v0) => t0 + v0, 0) / a0.length)(L.sites.filter((q0) => KS.R1.has(q0.id)).map((q0) => P.tier[q0.tier])) : P.tier[s.tier], D_ = P.dist[[200, 500].findIndex((w) => s.walk <= w) < 0 ? 2 : [200, 500].findIndex((w) => s.walk <= w)];
    const Pw = Pref * T_ * D_ * (0.8 * mC - 0.6) * (m.W / KD.WREF) * (1 - c) * (20 / 26) * wday; r.addL = Pw; if (KJ.night) r.addN = Pw * KJ.night; }
  if (KJ.void) { r.voidSite = true; r.entryMul = KJ.void.e; }
  if (KJ.ret) r.retOver = KJ.ret;
  return r; };
// ---- 版0.5（PLAN.md 11.2）：湾岸でない工場 M に効く案 m1〜m10 ----
const MX = over.mix || null;
const Mset = new Set(L.sites.filter((s0) => s0.type === 'kojo' && !KS.R1.has(s0.id)).map((s0) => s0.id));
const blend = (a, b, w) => Object.fromEntries(Object.keys(a).map((k0) => [k0, (1 - w) * a[k0] + w * b[k0]]));
const kOf0 = kOf;
const calMix = (om) => { const key = 'mix8c_' + om.toFixed(6); if (!L.Wd.CAL[key]) L.Wd.CAL[key] = L.Wd.CAL.office.map((v, j) => (1 - om) * v + om * L.Wd.CAL.jutaku[j]); return key; }; // 版0.6：工場（office の暦）と住宅地の暦を (1−ω):ω で
const kOfM = (s, Pref) => {
  const r = kOf0(s, Pref); if (!MX || !Mset.has(s.id)) return r;
  const mm = KM[s.id], isMix = !!mm && mm.W < 10000;
  const T_ = P.tier[s.tier], D_ = P.dist[[200, 500].findIndex((w) => s.walk <= w) < 0 ? 2 : [200, 500].findIndex((w) => s.walk <= w)];
  const add = (v) => { r.addL = (r.addL || 0) + v; };
  const Po = {};
  if (MX.m1 && isMix) add(Pref * T_ * D_ * (0.8 * MX.m1.mC - 0.6) * (mm.W / KD.WREF) * (1 - 0.27) * (20 / 26));
  if (MX.m2 && isMix && !(MX.m2.wMin != null && mm.W < MX.m2.wMin)) { add(Pref * T_ * D_ * MX.m2.b * (mm.W / KD.WREF) * (20 / 26)); r.capMulL = (r.capMulL || 1) * (1 + MX.m2.b); }
  if (MX.m3) r.capMulL = (r.capMulL || 1) * MX.m3.r;
  if (MX.m4) r.rentMul = (r.rentMul || 1) * MX.m4.r;
  if (MX.m4f) { const b0 = P.R0 * Math.pow(s.price / 1e7, P.b); r.rentMul = (r.rentMul || 1) * b0 / Math.max(P.floor, b0); } // 版0.6：下限を外す（u によらない比）
  if (MX.mRent && MX.mRent.byId && MX.mRent.byId[s.id] != null) { const b0 = Math.max(P.floor, P.R0 * Math.pow(s.price / 1e7, P.b)); r.rentMul = (r.rentMul || 1) * MX.mRent.byId[s.id] / b0; } // 版0.6：資料の家賃
  if (MX.m5) r.capMul = MX.m5.s;
  if (MX.m6) { const Ls_ = L.Lof(s, P); Po.capLunch = Math.min(0.85, Math.max(0.15, P.capLunch + MX.m6.w * (Ls_ - P.capLunch))); }
  if (MX.m7 && !(MX.m7.osmMax != null && (!mm || mm.osm500 > MX.m7.osmMax))) { r.voidSite = true; r.entryMul = MX.m7.e; }
  const toward = (to, w, Fto, calTo) => { r.Fmul = (P.attr.kojo + (Fto - P.attr.kojo) * w) / P.attr.kojo;
    Po.pRef = { ...P.pRef, kojo: P.pRef.kojo + (P.pRef[to] - P.pRef.kojo) * w }; Po.mix = { ...P.mix, kojo: blend(P.mix.kojo, P.mix[to], w) };
    Po.ret = { ...P.ret, kojo: blend({ a: P.ret.kojo[0], b: P.ret.kojo[1] }, { a: P.ret[to][0], b: P.ret[to][1] }, w) }; Po.ret.kojo = [Po.ret.kojo.a, Po.ret.kojo.b];
    if (calTo) Po.cal = { ...P.cal, kojo: P.cal[to] }; };
  const m9hit = MX.m9 && !!mm && mm.per1000 >= 9.0;
  if (MX.m8 && !m9hit && !(MX.m8.dayMax != null && s.day > MX.m8.dayMax)) { const om = MX.m8.k * (1 - s.day); toward('jutaku', om, P.attr.jutaku, om >= 0.5); }
  if (MX.m8c && !m9hit) { const om = MX.m8c.k * (1 - s.day); toward('jutaku', om, P.attr.jutaku, false); Po.cal = { ...P.cal, kojo: calMix(om) }; } // 版0.6：暦も連続に混ぜる
  if (MX.mJ && !(MX.mJ.rMin != null && (!mm || mm.R == null || mm.R < MX.mJ.rMin))) { const all5 = ['F', 'P', 'X', 'R', 'C']; const keys = MX.mJ.only || (MX.mJ.except ? all5.filter((k0) => !MX.mJ.except.includes(k0)) : all5); const w = MX.mJ.w, has = (k0) => keys.includes(k0); // 版0.7：mJ（PLAN 13.3）
    if (has('F')) r.Fmul = (P.attr.kojo + (P.attr.jutaku - P.attr.kojo) * w) / P.attr.kojo; if (has('P')) Po.pRef = { ...P.pRef, kojo: P.pRef.kojo + (P.pRef.jutaku - P.pRef.kojo) * w }; if (has('X')) Po.mix = { ...P.mix, kojo: blend(P.mix.kojo, P.mix.jutaku, w) };
    if (has('R')) { const b0 = blend({ a: P.ret.kojo[0], b: P.ret.kojo[1] }, { a: P.ret.jutaku[0], b: P.ret.jutaku[1] }, w); Po.ret = { ...P.ret, kojo: [b0.a, b0.b] }; } if (has('C') && w >= 0.5) Po.cal = { ...P.cal, kojo: P.cal.jutaku }; }
  if (MX.lamM) r.lamAttrK = P.lamAttr.jutaku * (MX.lamM.mode === 'site' ? ((mm && mm.osm500) || 0) / 2.49 : 1.35 / 2.49); // 版0.7：P4
  if (MX.mA) { r.Fmul = MX.mA.a / P.attr.kojo; } // 版0.6：人通りの属性の倍率だけを資料の値に
  if (m9hit) toward('shoten', MX.m9.k, P.attr.shoten, true);
  if (MX.m10) r.retOver = MX.m10.ret;
  if (Object.keys(Po).length) r.Pover = Po;
  return r; };
const kOfX = kOfM;
const Plam = (kx) => (kx.lamAttrK == null ? P : { ...P, lamAttr: { ...P.lamAttr, kojo: kx.lamAttrK } }); // 版0.7：P4（M の λ だけ）
const cal = L.calibrate(P);
const CF = process.env.CALFIX ? JSON.parse(require('fs').readFileSync(process.env.CALFIX, 'utf8')) : null; // 版0.6（J1）：較正を固定
if (CF) { cal.PrefBase = cal.Pref; cal.Pref = CF.Pref; cal.mapIter = 0; cal.mapMed = null; console.log(`地図全体の較正：しない（版0.6 の J1 の形）。P_ref を ${process.env.CALFIX.split('/').pop()} の ${cal.Pref.toFixed(1)} に固定`); }
else if (P.calMode === 'map') { // 司令塔の決定1：全候補地×較正用のくじ（k=1000・1001、評価と別の seed）で、参入あり・期待値の売れた客の中央値を44に
  const KC = [1000, 1001], tgt = P.target;
  const npins0 = {}; for (const s0 of L.sites) npins0[s0.st] = (npins0[s0.st] || 0) + 1;
  const byS0 = {}; for (const s0 of L.sites) (byS0[s0.st] = byS0[s0.st] || []).push(s0);
  const dec0 = (s) => { const a = byS0[s.st], d0 = P.d0 || 0.4; return a.reduce((t, q) => t + Math.exp(-Math.hypot(q.x - s.x, q.y - s.y) / d0), 0) / a.length; };
  const medAt = (Pref) => { const v = []; L.sites.forEach((s, i) => { const F = L.Fsite(s, P), lam = L.lamOf(s, P), Ls = L.Lof(s, P);
    for (const k of KC) { const kx = kOfX(s, Pref); const lamK = kx.lamAttrK == null ? lam : L.lamOf(s, Plam(kx)); const riv = L.drawRivals(s, 7000 + i * 101 + k, Plam(kx), kx.voidSite); const u = (L.D.rng(5000 + i * 37 + k)() * 2 - 1);
      v.push(L.runSite({ ...kx, attr: s.type, Pabs: Pref * F * (kx.Fmul || 1) * L.signalMul(riv.length, lamK, P), decayHit: dec0(s), rivals: riv, eps: cal.eps, rent: L.rentOf(s, P, P.rentSpread ? u : 0) * (kx.rentMul || 1), P: { ...P, ...(kx.Pover || {}), noise: false }, lam: lamK, L: Ls, entrySeed: 3000 + i * 53 + k, npins: npins0[s.st] }).N); } });
    v.sort((a, b) => a - b); return v[Math.floor(0.5 * (v.length - 1))]; };
  let x0 = Math.log(cal.Pref), f0 = medAt(cal.Pref) - tgt, x1 = x0 + 0.15, f1 = medAt(Math.exp(x1)) - tgt, it = 2;
  while (Math.abs(f1) > 0.05 && it < 10) { const x2 = x1 - f1 * (x1 - x0) / (f1 - f0); x0 = x1; f0 = f1; x1 = x2; f1 = medAt(Math.exp(x1)) - tgt; it++; }
  cal.PrefBase = cal.Pref; cal.Pref = Math.exp(x1); cal.mapIter = it; cal.mapMed = f1 + tgt;
  console.log(`地図全体の較正：基準の候補地の P_ref ${cal.PrefBase.toFixed(1)} → 地図全体 ${cal.Pref.toFixed(1)}（較正用のくじの中央値 ${cal.mapMed.toFixed(2)}・${it}回）`);
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
const npinsOf = {}; for (const s0 of L.sites) npinsOf[s0.st] = (npinsOf[s0.st] || 0) + 1;
const byStation = {}; for (const s0 of L.sites) (byStation[s0.st] = byStation[s0.st] || []).push(s0);
const decayOf = (s) => { const a = byStation[s.st], d0 = P.d0 || 0.4; return a.reduce((t, q) => t + Math.exp(-Math.hypot(q.x - s.x, q.y - s.y) / d0), 0) / a.length; };
const out = []; const doP2 = process.env.PARTS2 !== '0';
// 版0.6：遊ぶたびに変わる人通り（PLAN 12.6 の c4-play）。z は seed のずらし SO と候補地の番号から（12の世界で同じ＝1回の遊びで同じ）
const PLAY = over.play || null;
const playMul = L.sites.map((s0, i0) => { if (!PLAY) return 1; const r0 = L.D.rng(900001 + SO * 1009 + i0 * 7); const u1 = Math.max(1e-12, r0()), u2 = r0(); const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); return Math.exp(PLAY.sigma * z0 - PLAY.sigma * PLAY.sigma / 2); });
// 版0.6（J1）：M でない候補地の結果を保存から読む（CALFIX と組のときだけ。同じ置き値・同じ P_ref・同じ SO・同じ K・同じ地図であることを確かめる）
const overBase = JSON.stringify({ ...over, mix: undefined, act: undefined });
const envKey = JSON.stringify({ DAYNULL1: process.env.DAYNULL1 || null, TOKYO23: process.env.TOKYO23 ? require('path').basename(process.env.TOKYO23) : null });
const CA = process.env.CACHE ? JSON.parse(require('fs').readFileSync(process.env.CACHE, 'utf8')) : null;
if (CA) { if (!CF) throw new Error('CACHE は CALFIX と組で使う'); if (CA.Pref !== cal.Pref || CA.SO !== SO || CA.K !== K || CA.overBase !== overBase || CA.envKey !== envKey || CA.out.length !== L.sites.length || PLAY) throw new Error('CACHE が合わない'); }
const ACT = over.act || null;
const BUN = { price: 1180, pEff: 1180 / 1.3, cost: 90 }; // 版0.7：P5 の束（PLAN 13.3。PLAN-after 13.A）
for (let i = 0; i < L.sites.length; i++) {
  if (CA && !Mset.has(L.sites[i].id)) { if (CA.out[i].id !== L.sites[i].id) throw new Error('CACHE の順が違う'); out.push(CA.out[i]); continue; }
  const s = L.sites[i], kx0 = kOfX(s, cal.Pref), F = L.Fsite(s, P) * (kx0.Fmul || 1) * playMul[i], lam = L.lamOf(s, Plam(kx0)), Ls = L.Lof(s, P), draws = [];
  for (let k = SO; k < SO + K; k++) {
    const kx = kOfX(s, cal.Pref);
    const riv = L.drawRivals(s, 7000 + i * 101 + k, Plam(kx), kx.voidSite);
    const u = (L.D.rng(5000 + i * 37 + k)() * 2 - 1);
    const rent = L.rentOf(s, P, P.rentSpread ? u : 0) * (kx.rentMul || 1);
    const base = { ...kx, attr: s.type, Pabs: cal.Pref * F * L.signalMul(riv.length, lam, P), decayHit: decayOf(s), rivals: riv, eps: cal.eps, rent, P: kx.Pover ? { ...P, ...kx.Pover } : P, lam, L: Ls, entrySeed: 3000 + i * 53 + k, npins: npinsOf[s.st], noiseSeed: i * 1000 + k * 37 };
    const y = L.runSite(base);
    let act = null; if (ACT && Mset.has(s.id)) { act = Math.max(y.thru, y.lunch, y.night); for (const pr of ACT.prices) { const ya = L.runSite({ ...base, P: { ...base.P, myPrice: pr } }); act = Math.max(act, ya.thru, ya.lunch, ya.night); } }
    let aA = null, aB = null, aV = null; if (Mset.has(s.id)) { const vs = [y.thru, y.lunch, y.night]; for (const pr of [750, 950]) { const ya = L.runSite({ ...base, P: { ...base.P, myPrice: pr } }); vs.push(ya.thru, ya.lunch, ya.night); } // 版0.7：A＝9通り（決定㉕）
      const yb = L.runSite({ ...base, P: { ...base.P, myPrice: BUN.pEff } }); const add = (n) => (BUN.price - BUN.pEff - BUN.cost) * n * 26 * 12; // 版0.7：B＝束（客には 1,180÷1.3 円の一杯、売上は 1,180円、材料 +90円/杯）
      const vb = [yb.thru + add(yb.N), yb.lunch + add(yb.NL), yb.night === -Infinity ? -Infinity : yb.night + add(yb.NN)]; aA = Math.max(...vs); aB = Math.max(aA, ...vb); aV = vs.concat(vb).map((x) => Math.round(x)); }
    let p2 = null; if (doP2 && y.dem > 70) { const y2 = L.runSite({ ...base, parts: 2 }); p2 = y2.thru; } const p2a = process.env.P2ALL ? L.runSite({ ...base, parts: 2 }).thru : null;
    draws.push({ n: riv.length, riv: riv.map((r) => r.type[0] + (r.lunchOnly ? 'L' : '')).sort().join('') || '0', N: y.N, N1: y.N1, NL: y.NL, NN: y.NN, dem: y.dem, demL: y.demL, demN: y.demN,
      op: y.thru, opL: y.opL, opN: y.opN, lunch: y.lunch, night: y.night, saveL: y.saveL, saveN: y.saveN, op1: y.op1, op2: y.op2, p2, p2a, end: y.rivalsEnd, r24: y.r24, zero3: y.zero3, endTypes: y.endTypes,
      entries: y.entries, entryAt: y.entryAt, pMean: y.pSum / 36, sMean: y.sSum / 36, R: y.R, rent, ...(act != null ? { act } : {}), ...(aA != null ? { aA, aB, aV } : {}) });
  }
  out.push({ id: s.id, st: s.st, name: s.stName, town: s.town, type: s.type, tier: s.tier, walk: s.walk, price: s.price, quiet: !!s.quiet, F, lam, L: Ls, rentBase: L.rentOf(s, P, 0) * (kx0.rentMul || 1), draws });
}
const pool = out.flatMap((o) => o.draws);
const siteMean = (o, k) => mean(o.draws.map((d) => d[k]));
const fmtTier = Object.entries(P.tier).map(([k, v]) => `${k}:${v.toFixed(2)}`).join(',');
console.log(`置き値の上書き ${JSON.stringify(over)}  K=${K}（seed のずらし ${SO}）  候補地 ${out.length}  P_ref(F=1)=${cal.Pref.toFixed(1)}  eps=${cal.eps.toFixed(3)}  基準の L=${cal.Lref.toFixed(3)}  基準の組=${P.refRivals.join('+')}  週の揺れ=${!!P.noise}`);
console.log(`   段 ${fmtTier}  距離 ${P.dist.map((x) => x.toFixed(2)).join('/')}  参入 p0=${P.p0} p1=${P.p1}${P.entry ? '' : '（参入なし）'}  κ=${P.kappa}（L ${P.Lmode}）  b=${P.b} R0=${P.R0} 下限=${P.floor}  減る費用 ${P.saveMode}（${P.saveMode === 'flat' ? P.save / 1e4 + '万' : `昼${P.hoursL}h・夜${P.hoursN}h`}：パート1人で夜を閉める ${(L.saveOf(P, 1, 'night') / 1e4).toFixed(1)}万・昼を閉める ${(L.saveOf(P, 1, 'lunch') / 1e4).toFixed(1)}万／月）  常連 ${JSON.stringify(P.ret)}`);
const R = {};
R.c1 = q(pool.map((d) => d.N), 0.5);
console.log(`① 3年目の売れた客/日 の中央値（全くじ） ${R.c1.toFixed(1)}（目標 40〜52）  需要の中央値 ${q(pool.map((d) => d.dem), 0.5).toFixed(1)}  （候補地の平均の中央値 ${q(out.map((o) => siteMean(o, 'N')), 0.5).toFixed(1)}）`);
const over70 = pool.filter((d) => d.dem > 70).length / pool.length, over70s = out.filter((o) => siteMean(o, 'dem') > 70).length;
const slotOver = pool.filter((d) => d.demL > 70 * P.capLunch || d.demN > 70 * (1 - P.capLunch)).length / pool.length;
R.c2 = over70;
console.log(`② 需要/日が上限70を越える：くじの ${(100 * over70).toFixed(1)}%・候補地の平均で ${over70s}/${out.length}（${(100 * over70s / out.length).toFixed(1)}%）。昼か夜のどちらかの上限（${(70 * P.capLunch).toFixed(1)}・${(70 * (1 - P.capLunch)).toFixed(1)}）を越えるくじ ${(100 * slotOver).toFixed(1)}%（報告だけ）`);
const ranked = out.map((o) => ({ ...o, op: siteMean(o, 'op'), N: siteMean(o, 'N'), dem: siteMean(o, 'dem') })).sort((a, b) => b.op - a.op);
const top = ranked.slice(0, 50); const cnt = (arr, f) => arr.reduce((m, x) => ((m[f(x)] = (m[f(x)] || 0) + 1), m), {});
const tp = cnt(top, (x) => x.tier), ta = cnt(top, (x) => x.type); const js = (ta.jutaku || 0) + (ta.shoten || 0);
R.c3 = { tiers: Object.keys(tp).length, attrs: Object.keys(ta).length, js };
console.log(`③ 利益の上位50（候補地のくじの平均）：段 ${JSON.stringify(tp)}（${R.c3.tiers}種、目標4以上）・属性 ${JSON.stringify(ta)}（${R.c3.attrs}種、目標4以上）・住宅地か商店街 ${js}（目標8以上）・閑静の枠 ${top.filter((x) => x.quiet).length}`);
console.log('   上位10：' + top.slice(0, 10).map((o) => `${o.name}/${o.town}/${o.type}/段${o.tier}/F${o.F.toFixed(2)}/L${o.L.toFixed(2)}/家賃${(o.rentBase / 1000).toFixed(1)}千/年${(o.op / 1e4).toFixed(0)}万`).join('  '));
const all = pool.map((d) => d.op), mu = mean(all), vt = mean(all.map((v) => (v - mu) ** 2));
const vb = mean(out.map((o) => (siteMean(o, 'op') - mu) ** 2)), vw = mean(out.map((o) => { const m = siteMean(o, 'op'); return mean(o.draws.map((d) => (d.op - m) ** 2)); }));
R.c4 = vw / vt;
console.log(`④ 利益の分散：候補地の間 ${(100 * vb / vt).toFixed(0)}%・同じ候補地のくじの揺れ ${(100 * vw / vt).toFixed(0)}%（目標40%以下。家賃のばらつき±20%と開店のあとの参入も揺れに入る）`);
// ⑤ 1つの世界（くじ k）の上位50：3年目の時点で0軒（版0.6）。主＝3年目の終わり。参考＝3年目の初め・3年目にずっと0軒・開店の前（版0.5 の数え方）
const z = { end: [], r24: [], zero3: [], pre: [], weakEnd: [] }, r0 = [];
for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] })).sort((a, b) => b.d.op - a.d.op).slice(0, 50); r0.push(w);
  z.end.push(w.filter((x) => x.d.end === 0).length); z.r24.push(w.filter((x) => x.d.r24 === 0).length); z.zero3.push(w.filter((x) => x.d.zero3).length); z.pre.push(w.filter((x) => x.d.n === 0).length);
  z.weakEnd.push(w.filter((x) => x.d.endTypes === '0' || x.d.endTypes === 'k').length); }
R.c5 = Math.max(...z.end);
{ const comp = {}, compE = {}; r0.forEach((w) => w.forEach((x) => { comp[x.d.riv] = (comp[x.d.riv] || 0) + 1; compE[x.d.endTypes] = (compE[x.d.endTypes] || 0) + 1; }));
  console.log(`   1つの世界の上位50のライバルの組（${K}つの世界の合計。c=安売り k=こだわり s=老舗 L=昼だけ）開店の前：` + Object.entries(comp).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}:${v}`).join(' ') + '｜3年目の終わり：' + Object.entries(compE).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}:${v}`).join(' '));
  const ent = r0.flat(); console.log(`   その上位50の参入：1軒以上入った ${(100 * ent.filter((x) => x.d.entries > 0).length / ent.length).toFixed(0)}%・平均 ${mean(ent.map((x) => x.d.entries)).toFixed(2)}軒・月の参入の確率の平均 ${(100 * mean(ent.map((x) => x.d.pMean))).toFixed(2)}%・成功の度合い s の平均 ${mean(ent.map((x) => x.d.sMean)).toFixed(2)}`); }
console.log(`⑤ 1つの世界の上位50のうち、3年目の終わりにライバル0軒 ${z.end.join('/')}（目標15以下）｜3年目の初めに0軒 ${z.r24.join('/')}・3年目にずっと0軒 ${z.zero3.join('/')}・開店の前に0軒（版0.5 の数え方） ${z.pre.join('/')}・3年目の終わりに0軒かこだわり1軒だけ ${z.weakEnd.join('/')}`);
console.log(`   全くじ：開店の前に0軒 ${(100 * pool.filter((d) => d.n === 0).length / pool.length).toFixed(0)}%・3年目の終わりに0軒 ${(100 * pool.filter((d) => d.end === 0).length / pool.length).toFixed(0)}%・開店の前に0軒だった所が3年目の終わりも0軒 ${(100 * pool.filter((d) => d.n === 0 && d.end === 0).length / Math.max(1, pool.filter((d) => d.n === 0).length)).toFixed(0)}%・1軒以上の参入があったくじ ${(100 * pool.filter((d) => d.entries > 0).length / pool.length).toFixed(0)}%`);
// ⑥ 単純な規則：1つの世界で、規則の並べ方で上から10か所を選んだ平均の利益 ÷ その世界の本当の上位10の平均（上手なボット＝見える情報で利益を当てる上限として本当の上位を使う。版0.5 と同じ物差し）。
// 規則が見るのは開店の前に見える数（人通りの倍率・駅の段・家賃・開店の前のくじ）。営業時間の規則は、その営業時間の利益で測り、物差しは「営業時間も選ぶ本当の上位10」。
const best3 = (d) => Math.max(d.op, d.lunch, d.night);
const rentQ25 = q(pool.map((d) => d.rent), 0.25);
const rules = {
  '大きい駅（段5以上、人通りの倍率の大きい順）': [(x) => (x.o.tier >= 5 ? x.o.F : -1), 'op'],
  'ライバル0〜1軒（その中で人通りの倍率の大きい順）': [(x) => (x.d.n <= 1 ? x.o.F : -1), 'op'],
  '家賃が下から25%（その中で人通りの倍率の大きい順）': [(x) => (x.d.rent <= rentQ25 ? x.o.F : -1), 'op'],
  'ライバル0軒（その中で人通りの倍率の大きい順）': [(x) => (x.d.n === 0 ? x.o.F : -1), 'op'],
  '弱いライバルだけ（0軒かこだわり1軒、その中で人通りの倍率の大きい順）': [(x) => (x.d.riv === '0' || x.d.riv === 'k' ? x.o.F : -1), 'op'],
  '人通りだけ（人通りの倍率の大きい順）': [(x) => x.o.F, 'op'],
  '家賃だけ（家賃の安い順）': [(x) => 1e9 - x.d.rent, 'op'],
  '競合だけ（軒数の少ない順→人通り）': [(x) => (10 - x.d.n) * 100 + x.o.F, 'op'],
  '人通り÷家賃（倍率÷坪家賃の大きい順）': [(x) => x.o.F / x.d.rent, 'op'],
  ...Object.fromEntries(['office', 'shogyo', 'hanka', 'shoten', 'jutaku', 'kojo'].map((t) => [`属性 ${t} だけ（その中で人通りの倍率の大きい順）`, [(x) => (x.o.type === t ? x.o.F : -1), 'op']])),
  '時間帯：昼の重みの大きい順に昼だけ': [(x) => x.o.L, 'lunch'],
  '時間帯：夜の強い順（L の小さい順）に夜だけ': [(x) => 1 - x.o.L, 'night'],
  '時間帯：昼の重み0.75以上で昼だけ（その中で人通り順）': [(x) => (x.o.L >= 0.75 ? x.o.F : -1), 'lunch'],
};
R.c6 = {};
for (const [nm, [f, key]] of Object.entries(rules)) {
  const ratios = [], rnd = [];
  for (let k = 0; k < K; k++) {
    const w = out.map((o) => ({ o, d: o.draws[k] }));
    const val = (x) => (key === 'op' ? x.d.op : x.d[key]);
    const best = mean(w.map((x) => (key === 'op' ? x.d.op : best3(x.d))).sort((a, b) => b - a).slice(0, 10));
    const pick = w.slice().sort((a, b) => f(b) - f(a)).slice(0, 10); ratios.push(mean(pick.map(val)) / best);
    const sat = w.filter((x) => f(x) >= 0); rnd.push(mean(sat.map(val)) / best);
  }
  R.c6[nm] = mean(ratios);
  console.log(`⑥ ${nm}：上から10か所の利益÷本当の上位10${key === 'op' ? '' : '（営業時間も選ぶ）'} ${ratios.map((x) => (100 * x).toFixed(0) + '%').join('/')}（目標85%未満）・規則を満たす所から無作為に選ぶと ${(100 * mean(rnd)).toFixed(0)}%`);
}
// 見える情報のボット（検査役が足した物差し。設計書にない）：その世界の候補地を、「同じ候補地で開店の前の軒数が同じだった、ほかの世界のくじの利益の平均」
// （なければ同じ候補地のほかの世界の平均）で並べて上から10。遊ぶ人が地図とカードで見える数（場所・開店の前の軒数）から当てられる上限の近似。
if (K >= 2) { const botR = [], ruleVsBot = {};
  for (let k = 0; k < K; k++) {
    const w = out.map((o) => ({ o, d: o.draws[k] }));
    const est = (x) => { const others = x.o.draws.filter((_, j) => j !== k); const same = others.filter((d) => d.n === x.d.n); const a = same.length ? same : others; return mean(a.map((d) => d.op)); };
    const best = mean(w.map((x) => x.d.op).sort((a, b) => b - a).slice(0, 10));
    const bot = mean(w.slice().sort((a, b) => est(b) - est(a)).slice(0, 10).map((x) => x.d.op)); botR.push(bot / best);
    for (const [nm, [f, key]] of Object.entries(rules)) { if (key !== 'op') continue; const pick = w.slice().sort((a, b) => f(b) - f(a)).slice(0, 10); (ruleVsBot[nm] = ruleVsBot[nm] || []).push(mean(pick.map((x) => x.d.op)) / bot); }
  }
  R.bot = mean(botR); R.ruleVsBot = Object.fromEntries(Object.entries(ruleVsBot).map(([k, v]) => [k, mean(v)]));
  console.log(`   見える情報のボット（同じ候補地・同じ開店の前の軒数の、ほかの世界の平均で並べる）：本当の上位10の ${botR.map((x) => (100 * x).toFixed(0) + '%').join('/')}`);
  console.log('   単純な規則÷見える情報のボット：' + Object.entries(R.ruleVsBot).map(([k, v]) => `${k.replace(/（.*/, '')} ${(100 * v).toFixed(0)}%`).join('・'));
}
{ const ratios = []; for (let k = 0; k < K; k++) { const w = out.map((o) => o.draws[k]); ratios.push(mean(w.map((d) => d.op).sort((a, b) => b - a).slice(0, 10)) / mean(w.map(best3).sort((a, b) => b - a).slice(0, 10))); }
  console.log(`   参考：通しだけの本当の上位10 ÷ 営業時間も選ぶ本当の上位10 ${ratios.map((x) => (100 * x).toFixed(0) + '%').join('/')}`); }
// ⑦ 営業時間：オフィス街で昼だけ＞通し、繁華街で夜だけ＞通しの割合（閉めて減る費用はくじごとの saveL・saveN）
const ofType = (t) => pool.filter((d, j) => out[Math.floor(j / K)].type === t);
const hours = () => { const f = (t, k) => { const a = ofType(t); return a.filter((d) => (k === 'L' ? d.lunch : d.night) > d.op).length / a.length; }; return { off: f('office', 'L'), hanka: f('hanka', 'N'), offN: f('office', 'N'), hankaL: f('hanka', 'L') }; };
R.c7 = hours();
// 参考：閉めて減る費用の形を変えたら（月の差を後から足し直す。sim の中身は同じ）
const altHours = (mode) => { const P2 = { ...P, saveMode: mode, save: 200000 }; const dL = (L.saveOf(P2, 1, 'night') - L.saveOf(P, 1, 'night')) * 12, dN = (L.saveOf(P2, 1, 'lunch') - L.saveOf(P, 1, 'lunch')) * 12;
  const f = (t, k) => { const a = ofType(t); return a.filter((d) => (k === 'L' ? d.lunch + dL : d.night + dN) > d.op).length / a.length; }; return { off: f('office', 'L'), hanka: f('hanka', 'N') }; };
R.c7slot = altHours('slot'); R.c7flat20 = altHours('flat');
console.log(`   参考 減る費用の形：パート1人でも閉めた時間帯の給料20万が全部減る（slot）なら オフィス ${(100 * R.c7slot.off).toFixed(0)}%・繁華街 ${(100 * R.c7slot.hanka).toFixed(0)}%／どちらを閉めても月20万（版0.5 の上の端）なら ${(100 * R.c7flat20.off).toFixed(0)}%・${(100 * R.c7flat20.hanka).toFixed(0)}%`);
console.log(`⑦ オフィスで昼だけ＞通し ${(100 * R.c7.off).toFixed(0)}%（目標20%以上）・繁華街で夜だけ＞通し ${(100 * R.c7.hanka).toFixed(0)}%（目標20%以上）｜参考 オフィスで夜だけ＞通し ${(100 * R.c7.offN).toFixed(0)}%・繁華街で昼だけ＞通し ${(100 * R.c7.hankaL).toFixed(0)}%`);
for (const t of ['office', 'shogyo', 'hanka', 'shoten', 'jutaku', 'kojo']) { const a = ofType(t); if (!a.length) continue; const best = (d) => { const v = { 通し: d.op, 昼だけ: d.lunch, 夜だけ: d.night }; return Object.entries(v).sort((x, y) => y[1] - x[1])[0][0]; }; const c = cnt(a, best); const Ls = out.filter((o) => o.type === t).map((o) => o.L); console.log(`   ${t}（L の中央 ${q(Ls, 0.5).toFixed(2)}・幅 ${q(Ls, 0.1).toFixed(2)}〜${q(Ls, 0.9).toFixed(2)}）くじ${a.length}：いちばん得 ${JSON.stringify(c)}・昼の売れた客の中央 ${q(a.map((d) => d.NL), 0.5).toFixed(1)}・夜 ${q(a.map((d) => d.NN), 0.5).toFixed(1)}・昼だけ−通し の中央 ${(q(a.map((d) => d.lunch - d.op), 0.5) / 12e4).toFixed(1)}万円/月・夜だけ−通し ${(q(a.map((d) => d.night - d.op), 0.5) / 12e4).toFixed(1)}万円/月`); }
// ⑧ 上限を越えるくじのうち、パート2人で3年目の利益が上がる割合
const ov = pool.filter((d) => d.p2 != null); R.c8 = ov.length ? ov.filter((d) => d.p2 > d.op).length / ov.length : null;
console.log(`⑧ 需要が70を越えるくじ ${ov.length}：パートを1人足すと3年目の利益が上がる ${R.c8 == null ? '—' : (100 * R.c8).toFixed(0) + '%'}（目標30〜70%）${ov.length ? `・差の中央 ${(q(ov.map((d) => d.p2 - d.op), 0.5) / 1e4).toFixed(0)}万円/年` : ''}`);
// ⑨ 住宅地と繁華街の、1年目→3年目の客数の伸びの比
const g = (t) => q(ofType(t).map((d) => d.N / Math.max(1e-9, d.N1)), 0.5);
const gj = g('jutaku'), gh = g('hanka'), gs = g('shoten'); R.c9 = gj / gh;
console.log(`⑨ 3年目÷1年目の売れた客の中央：住宅地 ${gj.toFixed(2)}・商店街 ${gs.toFixed(2)}・繁華街 ${gh.toFixed(2)}・オフィス ${g('office').toFixed(2)}｜住宅地÷繁華街 ${R.c9.toFixed(2)}（目標1.3以上）`);
// ほかの数
const by = (f) => { const gg = {}; ranked.forEach((o) => (gg[f(o)] = gg[f(o)] || []).push(o)); return Object.entries(gg).map(([k, a]) => `${k}:${a.length}か所 利益${(q(a.map((x) => x.op), 0.5) / 1e4).toFixed(0)}万 客${q(a.map((x) => x.N), 0.5).toFixed(0)} 家賃${(q(a.map((x) => x.rentBase), 0.5) / 1000).toFixed(1)}千/坪`).join(' | '); };
console.log('段ごと（3年目の営業利益の中央値・年）', by((o) => '段' + o.tier));
console.log('属性ごと', by((o) => o.type));
console.log('閑静の枠', by((o) => (o.quiet ? 'quiet' : 'ほか')));
const rk = (a) => { const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = Array(a.length); o.forEach((x, k) => (r[x[1]] = k)); return r; };
const sp = (a, b) => { const ra = rk(a), rb = rk(b), n = a.length, m = (n - 1) / 2; let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (ra[i] - m) * (rb[i] - m); sx += (ra[i] - m) ** 2; sy += (rb[i] - m) ** 2; } return sxy / Math.sqrt(sx * sy); };
console.log(`利益と人通りの倍率の順位相関 ${sp(ranked.map((o) => o.op), ranked.map((o) => o.F)).toFixed(2)}・利益と地価 ${sp(ranked.map((o) => o.op), ranked.map((o) => o.price)).toFixed(2)}・利益と λ ${sp(ranked.map((o) => o.op), ranked.map((o) => o.lam)).toFixed(2)}・利益と L ${sp(ranked.map((o) => o.op), ranked.map((o) => o.L)).toFixed(2)}`);
const loss = pool.filter((d) => d.op < 0).length / pool.length; R.loss = loss;
console.log(`赤字（3年目の営業利益<0）のくじ ${(100 * loss).toFixed(1)}%・候補地 ${ranked.filter((o) => o.op < 0).length}｜3年目の利益の分布（万円/年）10% ${(q(all, 0.1) / 1e4).toFixed(0)}・25% ${(q(all, 0.25) / 1e4).toFixed(0)}・50% ${(q(all, 0.5) / 1e4).toFixed(0)}・75% ${(q(all, 0.75) / 1e4).toFixed(0)}・90% ${(q(all, 0.9) / 1e4).toFixed(0)}・99% ${(q(all, 0.99) / 1e4).toFixed(0)}・最大 ${(Math.max(...all) / 1e4).toFixed(0)}`);
console.log('開店のあとの参入の軒数ごと', Object.entries(cnt(pool, (d) => d.entries)).map(([n, c]) => `${n}軒:${c} 利益の中央${(q(pool.filter((d) => d.entries == n).map((d) => d.op), 0.5) / 1e4).toFixed(0)}万 赤字${(100 * pool.filter((d) => d.entries == n && d.op < 0).length / c).toFixed(0)}%`).join(' | '));
console.log('ライバルの軒数（開店の前）ごと', Object.entries(cnt(pool, (d) => d.n)).map(([n, c]) => `${n}軒:${c} 利益${(q(pool.filter((d) => d.n == n).map((d) => d.op), 0.5) / 1e4).toFixed(0)}万`).join(' | '));
// ---- 版0.7.1 で足した検査（線は PLAN.md 2章） ----
const nTop = Math.round(0.3 * ranked.length), topSet = new Set(ranked.slice(0, nTop).map((o) => o.id));
const grp = (f) => { const g2 = {}; for (const o of ranked) { const k = f(o); g2[k] = g2[k] || { n: 0, top: 0 }; g2[k].n++; if (topSet.has(o.id)) g2[k].top++; } return g2; };
const okG = (g2) => Object.values(g2).every((v) => v.top >= Math.max(2, Math.ceil(0.1 * v.n)));
const fmtG = (g2) => Object.entries(g2).map(([k, v]) => `${k} ${v.top}/${v.n}（${(100 * v.top / v.n).toFixed(0)}%）`).join('・');
const gA = grp((o) => o.type), gT = grp((o) => o.tier);
R.c11 = gA; R.c12a = gT;
console.log(`⑪ 属性ごと：全候補地の利益の上位30%（${nTop}か所）に入る数／属性の候補地 ${fmtG(gA)}（目標：どの属性も10%以上・2か所以上）`);
console.log(`⑫a 段ごと：同じく ${fmtG(gT)}（目標：どの段も10%以上・2か所以上）`);
const tiersK = [1, 2, 3, 4, 5, 6, 8];
const medBy = (k) => tiersK.map((t) => q(ranked.filter((o) => o.tier === t).map((o) => o[k]), 0.5));
const dm = medBy('dem'), nm = medBy('N'); const revD = [], revN = [];
for (let i = 1; i < tiersK.length; i++) { if (dm[i] < dm[i - 1]) revD.push(`段${tiersK[i - 1]}→${tiersK[i]}`); if (nm[i] < nm[i - 1]) revN.push(`段${tiersK[i - 1]}→${tiersK[i]}`); }
R.c12b = { dem: dm.map((x) => +x.toFixed(1)), N: nm.map((x) => +x.toFixed(1)), revD, revN };
console.log(`⑫b 段ごとの需要の中央 ${dm.map((x) => x.toFixed(1)).join('/')}（逆転 ${revD.join('・') || 'なし'}、目標：逆転なし）｜売れた客の中央 ${nm.map((x) => x.toFixed(1)).join('/')}（逆転 ${revN.join('・') || 'なし'}、報告だけ）`);
const c13 = r0.map((w) => w.filter((x) => x.d.n >= 1).length); R.c13 = c13;
const base0 = pool.filter((d) => d.n === 0).length / pool.length;
console.log(`⑬ 1つの世界の上位50のうち、開店の前にライバル1軒以上 ${c13.join('/')}（目標：どの世界も25以上）｜全くじの開店の前0軒 ${(100 * base0).toFixed(1)}%・上位50の0軒の寄り方 ${((mean(r0.map((w) => w.filter((x) => x.d.n === 0).length)) / 50) / Math.max(1e-9, base0)).toFixed(2)}`);
R.c14 = loss;
console.log(`⑭ 赤字のくじ ${(100 * loss).toFixed(1)}%（目標50%以下。判定は週の揺れを入れた組で。この組は 週の揺れ=${!!P.noise}）`);
// ---- 版0.7.2 の試し：⑤の2つの量・直しの案（後づけ、PLAN.md 2章）・段×軒数 ----
const over15 = z.end.filter((x) => x > 15).length / z.end.length; R.c5share = over15;
console.log(`⑤' 15を越える世界の割合 ${(100 * over15).toFixed(1)}%（${z.end.filter((x) => x > 15).length}/${z.end.length}、司令塔の決定2の主の量：10%以下）｜全部の世界の最大 ${Math.max(...z.end)}（今までの量：15以下）`);
const opAll = ranked.map((o) => o.op), p25 = q(opAll, 0.25);
const medG = (f) => { const g2 = {}; for (const o of ranked) (g2[f(o)] = g2[f(o)] || []).push(o.op); return Object.fromEntries(Object.entries(g2).map(([k, a]) => [k, q(a, 0.5)])); };
const mA = medG((o) => o.type), mT = medG((o) => o.tier);
const okM = (m) => Object.values(m).every((v) => v > p25);
console.log(`⑪'（直しの案）属性ごとの利益の中央値が全体の下から25%の点（${(p25 / 1e4).toFixed(0)}万）より上：` + Object.entries(mA).map(([k, v]) => `${k} ${(v / 1e4).toFixed(0)}万${v > p25 ? '' : '×'}`).join('・'));
console.log(`⑫a'（直しの案）段ごと：` + Object.entries(mT).map(([k, v]) => `段${k} ${(v / 1e4).toFixed(0)}万${v > p25 ? '' : '×'}`).join('・'));
const lift = (mean(r0.map((w) => w.filter((x) => x.d.n === 0).length)) / 50) / Math.max(1e-9, base0);
console.log(`⑬'（直しの案）上位50の0軒の寄り方 ${lift.toFixed(2)}（0.5〜1.5）`);
const within = (dir) => { const rs = []; let skip = 0; for (let k = 0; k < K; k++) for (const t of tiersK) { const w = out.filter((o) => o.tier === t).map((o) => ({ o, d: o.draws[k] }));
  const best = mean(w.map((x) => x.d.op).sort((a, b) => b - a).slice(0, 3)); if (best <= 0) { skip++; continue; }
  const pick = w.slice().sort((a, b) => dir * (a.d.n - b.d.n) || b.o.F - a.o.F).slice(0, 3); rs.push(mean(pick.map((x) => x.d.op)) / best); } return { r: rs.length ? mean(rs) : null, skip }; };
const wFew = within(1), wMany = within(-1);
console.log(`⑥'（直しの案）同じ段の中で上から3か所÷その段の本当の上位3：軒数の少ない順 ${wFew.r == null ? '—' : (100 * wFew.r).toFixed(0) + '%'}・多い順 ${wMany.r == null ? '—' : (100 * wMany.r).toFixed(0) + '%'}（85%未満。本当の上位3が0以下の段×世界 ${wFew.skip} を除く）`);
const byTN = tiersK.map((t) => { const a = pool.filter((d, j) => out[Math.floor(j / K)].tier === t); const g3 = (f) => { const b = a.filter(f).map((d) => d.op); return b.length ? `${(q(b, 0.5) / 1e4).toFixed(0)}万(${b.length})` : '—'; };
  return `段${t} 0軒 ${g3((d) => d.n === 0)}／1軒 ${g3((d) => d.n === 1)}／2軒以上 ${g3((d) => d.n >= 2)}`; });
console.log('段×開店の前の軒数の利益の中央値（くじ）：' + byTN.join('｜'));
const pass2 = { "⑤'": over15 <= 0.1, "⑪'": okM(mA), "⑫a'": okM(mT), "⑬'": lift >= 0.5 && lift <= 1.5, "⑥'": [wFew.r, wMany.r].every((r) => r == null || r < 0.85) };
console.log('直しの案の判定：' + Object.entries(pass2).map(([k, v]) => `${k}${v ? '○' : '×'}`).join(' '));
const pass = { '①': R.c1 >= 40 && R.c1 <= 52, '③': R.c3.tiers >= 4 && R.c3.attrs >= 4 && R.c3.js >= 8, '④': R.c4 <= 0.4, '⑤': R.c5 <= 15, '⑥': Object.values(R.c6).every((x) => x < 0.85), '⑦': R.c7.off >= 0.2 && R.c7.hanka >= 0.2, '⑧': R.c8 != null && R.c8 >= 0.3 && R.c8 <= 0.7, '⑨': R.c9 >= 1.3, '⑪': okG(gA), '⑫a': okG(gT), '⑫b': revD.length === 0, '⑬': Math.min(...c13) >= 25, '⑭': loss <= 0.5 };
console.log('判定：' + Object.entries(pass).map(([k, v]) => `${k}${v ? '○' : '×'}`).join(' ') + '（②は目標なし、⑩と効きの向きは dir6.js）');
// ---- 工場の検査（PLAN.md 3.1。回す前に書いた線）と、壊れの比べの判定（PLAN.md 3.2）----
const c5med = q(z.end, 0.5) === undefined ? null : (() => { const a = z.end.slice().sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; })();
const R1set = KS.R1, isKojo = (o) => o.type === 'kojo';
const kAll = ranked.filter(isKojo), kTop = kAll.filter((o) => topSet.has(o.id)).length;
const typeOfK = (o) => (KS.R1.has(o.id) ? 'wangan' : !KM[o.id] ? 'nomesh' : KM[o.id].W >= 10000 ? 'office' : 'mix');
const kBy = {}; for (const o of kAll) { const t = typeOfK(o); kBy[t] = kBy[t] || { n: 0, top: 0, ops: [] }; kBy[t].n++; kBy[t].ops.push(o.op); if (topSet.has(o.id)) kBy[t].top++; }
const siteMed = q(ranked.map((o) => o.op), 0.5), mid = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const kMed = mid(kAll.map((o) => o.op)), allMed = mid(ranked.map((o) => o.op));
// 営業時間も選ぶ利益で数えた ⑪k（報告だけ）
const rankedBest = out.map((o) => ({ id: o.id, type: o.type, v: mean(o.draws.map((d) => Math.max(d.op, d.lunch, d.night))) })).sort((a, b) => b.v - a.v);
const topBest = new Set(rankedBest.slice(0, nTop).map((o) => o.id)); const kTopBest = kAll.filter((o) => topBest.has(o.id)).length;
const kTopBestW = kAll.filter((o) => topBest.has(o.id) && KS.R1.has(o.id)).length;
// H2：工場を選ぶ1本の規則（メンバーが10未満なら、メンバーだけの平均）
const h2rules = { '工場だけ（人通り順）': [(o) => o.type === 'kojo', 'op'], '工場の湾岸・物流の型だけ（人通り順）': [(o) => R1set.has(o.id), 'op'], '工場の湾岸・物流の型だけ・昼だけ営業': [(o) => R1set.has(o.id), 'lunch'] };
const H2 = {};
for (const [nm, [f, key]] of Object.entries(h2rules)) { const rs = [];
  for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] }));
    const best = mean(w.map((x) => (key === 'op' ? x.d.op : best3(x.d))).sort((a, b) => b - a).slice(0, 10));
    const mem = w.filter((x) => f(x.o)).sort((a, b) => b.o.F - a.o.F).slice(0, 10); rs.push(mean(mem.map((x) => (key === 'op' ? x.d.op : x.d[key]))) / best); }
  H2[nm] = mean(rs); }
const kpass = { '⑪k': kTop >= Math.max(2, Math.ceil(0.1 * kAll.length)), 'H1': kTop <= Math.floor(0.5 * kAll.length), 'H2': Object.values(H2).every((v) => v < 0.85), 'H3': kMed <= allMed };
const gA5 = Object.fromEntries(Object.entries(gA).filter(([k]) => k !== 'kojo'));
const passB = { '③': pass['③'], '④': pass['④'], '⑤中央': c5med <= 15, '⑥': pass['⑥'], '⑦off': R.c7.off >= 0.2, '⑧': pass['⑧'], '⑨': pass['⑨'], '⑪5': okG(gA5), '⑫a': pass['⑫a'], '⑫b': pass['⑫b'], '⑬': pass['⑬'] };
console.log(`⑤ 世界ごとの数の中央値 ${c5med}（主の量：15以下）・最大 ${Math.max(...z.end)}`);
console.log(`工場 ⑪k 上位30%に ${kTop}/${kAll.length}（線 3以上）・H1（12以下）・型ごと：` + Object.entries(kBy).map(([t, v]) => `${t} ${v.top}/${v.n} 利益の中央${(mid(v.ops) / 1e4).toFixed(0)}万`).join('・') + `｜工場の利益の中央 ${(kMed / 1e4).toFixed(0)}万・全候補地の中央 ${(allMed / 1e4).toFixed(0)}万（H3：工場≦全体）`);
console.log(`工場（報告）営業時間も選ぶ利益で上位30%に ${kTopBest}/${kAll.length}（うち湾岸・物流の型 ${kTopBestW}）`);
console.log('工場 H2：' + Object.entries(H2).map(([k, v]) => `${k} ${(100 * v).toFixed(0)}%`).join('・') + '（どれも85%未満）');
console.log('工場の候補地ごと（利益の平均・売れた客・昼の需要・夜の需要・上位30%）：' + kAll.map((o) => `${o.town}[${typeOfK(o)}] ${(o.op / 1e4).toFixed(0)}万/${o.N.toFixed(0)}人/昼${mean(out.find((x) => x.id === o.id).draws.map((d) => d.demL)).toFixed(0)}/夜${mean(out.find((x) => x.id === o.id).draws.map((d) => d.demN)).toFixed(0)}${topSet.has(o.id) ? '★' : ''}`).join('｜'));
console.log('工場の判定：' + Object.entries(kpass).map(([k, v]) => `${k}${v ? '○' : '×'}`).join(' ') + '｜壊れの比べ：' + Object.entries(passB).map(([k, v]) => `${k}${v ? '○' : '×'}`).join(' '));
R.kojo = { kTop, kBy: Object.fromEntries(Object.entries(kBy).map(([t, v]) => [t, { top: v.top, n: v.n, med: Math.round(mid(v.ops) / 1e4) }])), kMed: Math.round(kMed / 1e4), allMed: Math.round(allMed / 1e4), kTopBest, kTopBestW, H2: Object.fromEntries(Object.entries(H2).map(([k, v]) => [k, Math.round(100 * v)])), kpass, passB, c5med };

// ---- 版0.3 で足した報告（PLAN.md 9章。回す前に書いた線）：湾岸の種類の検査 ⑪w・H1w・H2w・H3w、残りの工場 ⑪r、暗記の当たり ----
{ const wAll = kAll.filter((o) => KS.R1.has(o.id)), rest = kAll.filter((o) => !KS.R1.has(o.id));
  const wTop = wAll.filter((o) => topSet.has(o.id)).length, rTop = rest.filter((o) => topSet.has(o.id)).length;
  const wMed = wAll.length ? mid(wAll.map((o) => o.op)) : null, rMed = rest.length ? mid(rest.map((o) => o.op)) : null;
  const h2w = { '湾岸だけ（人通り順）': [(o) => o.F, 'op'], '湾岸だけ（働き手の多い順）': [(o) => (KM[o.id] ? KM[o.id].W : 0), 'op'], '湾岸だけ・昼だけ（働き手の多い順）': [(o) => (KM[o.id] ? KM[o.id].W : 0), 'lunch'] };
  const H2w = {}; for (const [nm, [f, key]] of Object.entries(h2w)) { const rs = [];
    for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] }));
      const best = mean(w.map((x) => (key === 'op' ? x.d.op : best3(x.d))).sort((a, b) => b - a).slice(0, 10));
      const mem = w.filter((x) => KS.R1.has(x.o.id)).sort((a, b) => f(b.o) - f(a.o)).slice(0, 10); if (!mem.length) continue; rs.push(mean(mem.map((x) => (key === 'op' ? x.d.op : x.d[key]))) / best); }
    H2w[nm] = rs.length ? Math.round(100 * mean(rs)) : null; }
  // 暗記の当たり：1つの世界（くじ k）で、湾岸を無作為に1つ選んだとき、その世界の利益の上位30%に入る確率（全候補地を無作為に選べば 0.3）
  let hitW = 0, nW = 0; for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] })).sort((a, b) => b.d.op - a.d.op); const top30 = new Set(w.slice(0, nTop).map((x) => x.o.id)); for (const o of wAll) { nW++; if (top30.has(o.id)) hitW++; } }
  const wLine = Math.max(2, Math.ceil(0.1 * wAll.length));
  const wpass = { '⑪w': wTop >= wLine, 'H1w': wTop <= Math.floor(0.5 * wAll.length), 'H2w': Object.values(H2w).every((v) => v == null || v < 85), 'H3w': wMed != null && wMed <= allMed };
  const topLine = ranked[nTop - 1].op;
  console.log(`湾岸の種類（版0.3）：上位30%（線 ${(topLine / 1e4).toFixed(0)}万）に ${wTop}/${wAll.length}（⑪w 線 ${wLine}以上・H1w ${Math.floor(0.5 * wAll.length)}以下）・湾岸の利益の中央 ${wMed == null ? '—' : (wMed / 1e4).toFixed(0)}万・全体の中央 ${(allMed / 1e4).toFixed(0)}万（H3w）・H2w ` + Object.entries(H2w).map(([k2, v]) => `${k2} ${v}%`).join('・') + `・湾岸を無作為に1つ選んで上位30%に入る ${nW ? (100 * hitW / nW).toFixed(0) : '—'}%（全候補地なら30%）｜残りの工場 ${rTop}/${rest.length}・中央 ${rMed == null ? '—' : (rMed / 1e4).toFixed(0)}万`);
  console.log('湾岸の判定：' + Object.entries(wpass).map(([k2, v]) => `${k2}${v ? '○' : '×'}`).join(' '));
  console.log('SUMMARY3 ' + JSON.stringify({ over, SO, nSites: out.length, nTop, topLine: Math.round(topLine / 1e4), kojoN: kAll.length, kTop, wN: wAll.length, wTop, wMed: wMed == null ? null : Math.round(wMed / 1e4), allMed: Math.round(allMed / 1e4), rN: rest.length, rTop, rMed: rMed == null ? null : Math.round(rMed / 1e4), H2w, hitW: nW ? Math.round(100 * hitW / nW) : null, wpass, kpass, passB, wSites: wAll.map((o) => ({ town: o.town, op: Math.round(o.op / 1e4), top: topSet.has(o.id) })), c12a: Object.fromEntries(Object.entries(gT).map(([k2, v]) => [k2, v.top + '/' + v.n])), Pref: +cal.Pref.toFixed(1), capLunch: P.capLunch })); }
const c6max = Math.max(...Object.values(R.c6));
console.log('SUMMARY ' + JSON.stringify({ kojo: R.kojo, over, K, SO, c1: +R.c1.toFixed(1), c2: +(100 * R.c2).toFixed(1), c3: R.c3, c4: Math.round(100 * R.c4), c5: z.end, c5r24: z.r24, c5pre: z.pre, c6max: Math.round(100 * c6max), bot: R.bot == null ? null : Math.round(100 * R.bot), ruleVsBotMax: R.ruleVsBot ? Math.round(100 * Math.max(...Object.values(R.ruleVsBot))) : null, c6: Object.values(R.c6).map((v) => Math.round(100 * v)), c7: { off: Math.round(100 * R.c7.off), hanka: Math.round(100 * R.c7.hanka) }, c7slot: { off: Math.round(100 * R.c7slot.off), hanka: Math.round(100 * R.c7slot.hanka) }, c8: R.c8 == null ? null : Math.round(100 * R.c8), c9: +R.c9.toFixed(2), loss: +(100 * loss).toFixed(1), pass, nPass: Object.values(pass).filter(Boolean).length, c11: Object.fromEntries(Object.entries(gA).map(([k, v]) => [k, v.top + '/' + v.n])), c12a: Object.fromEntries(Object.entries(gT).map(([k, v]) => [k, v.top + '/' + v.n])), c12b: R.c12b, c13, calCombos: cal.combos || null, Pref: +cal.Pref.toFixed(1), PrefBase: cal.PrefBase ? +cal.PrefBase.toFixed(1) : null, c5share: +(100 * over15).toFixed(1), lift: +lift.toFixed(2), wFew: wFew.r == null ? null : Math.round(100 * wFew.r), wMany: wMany.r == null ? null : Math.round(100 * wMany.r), pass2 }));
if (process.env.P2ALL) { const bestP = (o) => mean(o.draws.map((d) => Math.max(d.op, d.p2a))); const p2only = (o) => mean(o.draws.map((d) => d.p2a));
  const rb = out.map((o) => ({ id: o.id, type: o.type, town: o.town, v: bestP(o), v1: mean(o.draws.map((d) => d.op)), v2: p2only(o) })).sort((a, b) => b.v - a.v);
  const tb = new Set(rb.slice(0, nTop).map((o) => o.id)); const line = rb[nTop - 1].v;
  const kk = rb.filter((o) => o.type === 'kojo'); const kIn = kk.filter((o) => tb.has(o.id)); const kW = kIn.filter((o) => KS.R1.has(o.id)).length;
  const line1 = ranked[nTop - 1].op; const kVs1 = kk.filter((o) => o.v > line1);
  console.log(`P2ALL 全候補地が「パート1人と2人の良いほう」で並んだ上位30%（線 ${(line / 1e4).toFixed(0)}万）に入る工場 ${kIn.length}/25（うち湾岸 ${kW}）｜工場だけ良いほう・ほかはパート1人の線（${(line1 / 1e4).toFixed(0)}万）を越える工場 ${kVs1.length}/25`);
  console.log('P2ALL 工場の候補地（パート1人/2人/良いほう 万円）：' + kk.filter((o) => KS.R1.has(o.id) || tb.has(o.id)).map((o) => `${o.town} ${(o.v1 / 1e4).toFixed(0)}/${(o.v2 / 1e4).toFixed(0)}/${(o.v / 1e4).toFixed(0)}${tb.has(o.id) ? '★' : ''}`).join('｜')); }
// ---- 版0.4（PLAN.md 10.3）：SUMMARY4。世界ごとの湾岸・工場の数、働き手のいちばん多い湾岸を選ぶ規則の当たり、湾岸の候補地ごとの世界の数、東雲2丁目の順位。合否の線は持たない ----
{ const wAll4 = out.filter((o) => o.type === 'kojo' && KS.R1.has(o.id)), kAll4 = out.filter((o) => o.type === 'kojo');
  const topW = wAll4.length ? wAll4.slice().sort((a, b) => (KM[b.id] ? KM[b.id].W : 0) - (KM[a.id] ? KM[a.id].W : 0))[0] : null;
  const wWorld = [], kWorld = [], perW = Object.fromEntries(wAll4.map((o) => [o.town, 0])); let hitTop = 0;
  for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] })).sort((a, b) => b.d.op - a.d.op); const t30 = new Set(w.slice(0, nTop).map((x) => x.o.id));
    wWorld.push(wAll4.filter((o) => t30.has(o.id)).length); kWorld.push(kAll4.filter((o) => t30.has(o.id)).length);
    for (const o of wAll4) if (t30.has(o.id)) perW[o.town]++; if (topW && t30.has(topW.id)) hitTop++; }
  const shinRank = ranked.findIndex((o) => o.town === '東雲2丁目' && o.type === 'kojo');
  console.log(`版0.4 の報告：世界ごとの上位30%の湾岸 ${wWorld.join('/')}・工場 ${kWorld.join('/')}｜働き手のいちばん多い湾岸（${topW ? topW.town : '—'}）を選ぶ規則の当たり ${topW ? Math.round(100 * hitTop / K) : '—'}%｜湾岸ごとの世界の数 ${JSON.stringify(perW)}｜東雲2丁目の順位 ${shinRank < 0 ? '—' : shinRank + 1}/${ranked.length}`);
  console.log('SUMMARY4 ' + JSON.stringify({ wWorld, kWorld, topW: topW ? topW.town : null, hitTopW: topW ? Math.round(100 * hitTop / K) : null, perW, shinRank: shinRank < 0 ? null : shinRank + 1, nSites: ranked.length, K })); }
// ---- 版0.5（PLAN.md 11.1）：SUMMARY5。⑪k（線3）・⑪m・H1m・H2m・H1w と報告 ----
{ const Mo = ranked.filter((o) => Mset.has(o.id)), Wo = ranked.filter((o) => o.type === 'kojo' && KS.R1.has(o.id));
  const mTop = Mo.filter((o) => topSet.has(o.id)), wTop5 = Wo.filter((o) => topSet.has(o.id)).length;
  const mWorld = [], perM = Object.fromEntries(Mo.map((o) => [o.town, 0])); let hitM = 0, nM = 0; const h2 = { F: [0, 0], W: [0, 0] }; const h2p = { F: [], W: [] };
  const Wof = (o) => (KM[o.id] ? KM[o.id].W : 0);
  for (let k = 0; k < K; k++) { const w = out.map((o) => ({ o, d: o.draws[k] })).sort((a, b) => b.d.op - a.d.op); const t30 = new Set(w.slice(0, nTop).map((x) => x.o.id));
    const wm = w.filter((x) => Mset.has(x.o.id)); mWorld.push(wm.filter((x) => t30.has(x.o.id)).length);
    for (const x of wm) { nM++; if (t30.has(x.o.id)) { hitM++; perM[x.o.town]++; } }
    const best2 = wm.slice(0, 2).filter((x) => t30.has(x.o.id)).length; // wm は利益の順
    const byF = wm.slice().sort((a, b) => b.o.F - a.o.F).slice(0, 2).filter((x) => t30.has(x.o.id)).length;
    const byW = wm.slice().sort((a, b) => Wof(b.o) - Wof(a.o)).slice(0, 2).filter((x) => t30.has(x.o.id)).length;
    h2.F[0] += byF; h2.F[1] += best2; h2.W[0] += byW; h2.W[1] += best2;
    const best10 = mean(w.slice(0, 10).map((x) => x.d.op));
    h2p.F.push(mean(wm.slice().sort((a, b) => b.o.F - a.o.F).slice(0, 10).map((x) => x.d.op)) / best10); h2p.W.push(mean(wm.slice().sort((a, b) => Wof(b.o) - Wof(a.o)).slice(0, 10).map((x) => x.d.op)) / best10); }
  const H2m = { F: h2.F[1] ? Math.round(100 * h2.F[0] / h2.F[1]) : null, W: h2.W[1] ? Math.round(100 * h2.W[0] / h2.W[1]) : null };
  const h2ok = (H2m.F == null || H2m.W == null) ? null : (H2m.F < 85 && H2m.W < 85);
  const pass5 = { '⑪k': kTop >= 3, '⑪m': mTop.length >= 2, 'H1m': mTop.length <= Math.floor(Mo.length / 2), 'H2m': h2ok, 'H1w': wTop5 <= Math.floor(Wo.length / 2) };
  const mOps = Mo.map((o) => o.op);
  console.log(`版0.5：湾岸でない工場 M 上位30%に ${mTop.length}/${Mo.length}（${mTop.map((o) => o.town).join('・') || 'なし'}）・世界ごと ${mWorld.join('/')}・M を無作為に選んで当たる ${nM ? Math.round(100 * hitM / nM) : '—'}%・H2m 人通り順 ${H2m.F ?? '—'}%・働き手順 ${H2m.W ?? '—'}%｜M の利益の中央 ${(mid(mOps) / 1e4).toFixed(0)}万・黒字 ${mOps.filter((v) => v > 0).length}｜判定 ` + Object.entries(pass5).map(([k2, v]) => `${k2}${v == null ? '判定なし' : v ? '○' : '×'}`).join(' '));
  console.log('SUMMARY5 ' + JSON.stringify({ over, SO, nSites: out.length, nTop, kTop, mN: Mo.length, mTop: mTop.length, mNames: mTop.map((o) => o.town), mWorld, perM, hitM: nM ? Math.round(100 * hitM / nM) : null, H2m, H2mProfit: { F: Math.round(100 * mean(h2p.F)), W: Math.round(100 * mean(h2p.W)) }, wN: Wo.length, wTop: wTop5, pass5, mMed: Math.round(mid(mOps) / 1e4), mPos: mOps.filter((v) => v > 0).length, mSites: Mo.map((o) => ({ town: o.town, op: Math.round(o.op / 1e4), F: +o.F.toFixed(3) })), c11: Object.fromEntries(Object.entries(gA).map(([k2, v]) => [k2, v.top])), passB, pass, Pref: +cal.Pref.toFixed(1), topLine: Math.round(ranked[nTop - 1].op / 1e4) })); }
if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, JSON.stringify(out.map((o) => ({ ...o, draws: o.draws.map(({ entryAt, ...d }) => d) }))));
// ---- 版0.6（PLAN.md 12章）：SUMMARY6。M の候補地ごと・世界ごとの事実（暗記 (ii) の材料）・値段の打ち手・較正の形 ----
{ const Mo6 = out.filter((o) => Mset.has(o.id)); const nTop6 = Math.round(0.3 * out.length);
  const t30w = []; for (let k = 0; k < K; k++) { const w = out.map((o) => ({ id: o.id, v: o.draws[k].op })).sort((a, b) => b.v - a.v); t30w.push(new Set(w.slice(0, nTop6).map((x) => x.id))); }
  const mDetail = Mo6.map((o) => { const m = KM[o.id] || {}; return { id: o.id, town: o.town, tier: o.tier, walk: o.walk, F: +o.F.toFixed(4), W: m.W ?? null, R: m.R ?? null, eat: m.eat ?? null, osm500: m.osm500 ?? null, day: +(L.sites.find((x) => x.id === o.id).day).toFixed(4), rentBase: Math.round(o.rentBase),
    w: o.draws.map((d, k) => [t30w[k].has(o.id) ? 1 : 0, d.n, Math.round(d.dem * 10) / 10, Math.round(d.rent), Math.round(d.op / 1e4)]) }; });
  let actRes = null;
  if (ACT) { const v = out.map((o) => ({ id: o.id, m: Mset.has(o.id), v: mean(o.draws.map((d) => (d.act != null ? d.act : Math.max(d.op, d.lunch, d.night)))) })).sort((a, b) => b.v - a.v);
    const ts = new Set(v.slice(0, nTop6).map((x) => x.id)); actRes = { prices: ACT.prices, mTopAct: Mo6.filter((o) => ts.has(o.id)).map((o) => o.town), lineAct: Math.round(v[nTop6 - 1].v / 1e4) }; }
  console.log('SUMMARY6 ' + JSON.stringify({ calFix: CF ? CF.Pref : null, cache: !!CA, Pref: cal.Pref, play: PLAY, playMulM: PLAY ? Mo6.map((o) => +playMul[L.sites.findIndex((x) => x.id === o.id)].toFixed(3)) : null, act: actRes, mDetail })); }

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
if (process.env.SAVE6) require('fs').writeFileSync(process.env.SAVE6, JSON.stringify({ Pref: cal.Pref, SO, K, overBase, envKey, out }));
