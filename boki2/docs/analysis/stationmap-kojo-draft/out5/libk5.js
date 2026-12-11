// 版0.5 の試しの写し（設計の担当、12/8）。元は ../libk3.js（書き換えない）。変えたのは2か所だけ（PLAN.md 11.2）：root の場所（1つ深いので）と、昼の世界だけの席と人の倍率 o.capMulL（省けば libk3.js と同じ数）。
// 版0.3 の試しの写し（戦略構想 Opus 5.5、11/25）。元は libk.js（書き換えない）。変えたのは1行だけ：環境変数 TOKYO23 があれば、地図のデータをそのファイルから読む（入れ替えたあとの地図。PLAN.md 9章）。省けば libk.js と同じ数。
// 工場の仕組みの試し（戦略構想 Opus 5.5、11/17）。元は ../stationmap-v071-draft/lib71.js（書き換えない）。足した切り替え（全部省けば lib71.js と同じ数。PLAN.md 2章）：
//   runSite の o.addL・o.addN（昼・夜の世界の潜在客に足す絶対の数＝K1・K5）、o.capMul（席と人の上限・K3）、o.retOver（常連の倍率の上書き・K6）、o.entryMul（参入の確率の倍率・K2）、
//   drawRivals の o.voidSite（開店の前のライバルを0軒に・K2）。
// 以下は lib71.js の頭書き。
// 版0.7.1 の試しの写し（戦略構想・管理 Opus 5.5、11/10）。元は stationmap-v06-reasoning/lib6r.js。足した切り替え（全部省けば lib6r.js と同じ数）：
//   refMode 'mix'（較正を基準の候補地のくじ＝軒数 c±1・型の重み・老舗の昼だけ の重みつきの中央値で）・entryHit 'decay'＋d0（参入の効きを駅の中の距離で弱める）・
//   whiteSpace γ（開店のあと0軒の所では成功で寄る分を ×(1+γ)）・demandSignal θ（開店の前の軒数が中心より多い所は潜在客も多い。くじの期待で1に正規化）・Lmode 'meshAdj'＋nu（day から夜の飲食の働き手を引く）。
// 以下は元の頭書き。論証検査役の写し（stationmap-v06-reasoning）。足した置き値：entryDelay（予兆の遅れ、か月）・entryHit 'pins'（参入の場所を駅のピンで割る）・myPrice（自店の値段）。どれも省けば元の lib6.js と同じ数。
// DESIGN-STATIONMAP 版0.6 の 4章（4.1〜4.7）の初めの置き値を、いまのゲームの式（js/sim/world.js・rivals.js・coef.js）にそのまま当てる共通部品。
// 版0.6 の数字の論証（docs/audit/DESIGN-STATIONMAP-v06-measure.md）のために、検査役が版0.5 の台本（../stationmap-v05-reasoning/lib5.js）を写して直した。
// ゲームのファイル・データは書き換えない（coef の値は1か所ずつ一時的に変えて、元に戻す）。データは js/data/tokyo23.js（452駅・981候補地・day・food・quiet 98）。
// 版0.5 の台本からの違い（版0.6 の 4章）：
//   4.3 開店のあとの参入 p＝p₀×λ＋p₁×s、s＝clamp((自店の3か月平均の客/日−44)/44,0,1)×(評判/3)。型は半分が自店と同じ型（平均の店は 850円・評判3 なので老舗を「同じ型」とする。
//       dir の「同じ型＝老舗」と同じ読み）、残りは属性の重み。2か月前の予兆は省いた（入った月から効く）。入る場所は「自店の駅の候補地の空き」だが、sim では自店と同じ市場に入れた（距離の差は入れていない）。
//   4.5 昼の重み L：候補地ごとに Nt＝max(0.05,(1−day)＋κ×(food÷0.0708−1))、L＝day÷(day＋Nt)。day のない4本は属性の day の中央値。属性の L の表はやめた。
//   4.5 閉めて減る費用：パート1人は 20万×(閉めた時間帯の時間÷9)（昼4・夜5時間）、パート2人は 20万。光熱の固定（5万）も時間の割合。
//   ⑤ のために3年目の初め・終わりのライバルの軒数を返す。
// 前の検査の台本（../stationmap-v04-reasoning/lib.js）からの違い：
//   段は tier（乗り換えを除いた foot の段。閑静の枠でピンが増えても変わらない）、客層の混ざり・暦・昼の重み L・相場の値段は 4.1 の表で属性ごと、
//   相場の値段は固定（4.3）、軒数は四捨五入の中心±1（0.2・0.6・0.2）、開店のあとの参入（月 0.01×λ）、老舗の3割は昼だけ（4.5）、
//   昼と夜を2つの世界に分けて回す（4.5：新規は N×L と N×(1−L)、常連も昼と夜に分けて持つ、席と人の上限は昼0.45・夜0.55）、
//   常連の入り方 retain・離れ方 churn に属性の倍率（4.7）。
global.window = global; const path = require('path'); const root = path.resolve(__dirname, '../../../..');
const STORY = require(root + '/tools/ramen-files.js').story;
['js/core.js', 'js/data/accounts.js', 'js/data/kubun.js', 'js/sim/store.js', ...STORY, 'js/data/tokyo23.js'].forEach((f) => require(f === 'js/data/tokyo23.js' && process.env.TOKYO23 ? path.resolve(process.env.TOKYO23) : path.join(root, f)));
const D = window.SIMDATA, Wd = D.world, RV = D.rivals, C = D.coef, T = D.tokyo23; if (D.y2) D.y2.stream = null;
const ST = Object.fromEntries(T.stations.map((s) => [s.id, s]));
const TYPES3 = ['cheap', 'kodawari', 'shinise'];
// ---- 版0.5 4章の初めの置き値 ----
const DEF = {
  // 4.1 人通りの倍率 F＝段×距離×属性（段は station.tier）
  tier: { 1: 0.7, 2: 0.8, 3: 0.9, 4: 1.0, 5: 1.15, 6: 1.3, 8: 1.5 },
  dist: [1.15, 1.0, 0.8], // 〜200m・〜500m・501m〜
  attr: { hanka: 1.15, shogyo: 1.1, office: 1.0, shoten: 1.0, jutaku: 0.8, kojo: 0.6 },
  // 4.1 の表：客層の混ざり・暦・昼の重み L・相場の値段 pRef
  mix: {
    office: { office: 0.70, family: 0.10, student: 0.05, tourist: 0.15 },
    shogyo: { office: 0.50, family: 0.25, student: 0.10, tourist: 0.15 },
    hanka: { office: 0.35, family: 0.15, student: 0.20, tourist: 0.30 },
    shoten: { office: 0.30, family: 0.55, student: 0.10, tourist: 0.05 },
    jutaku: { office: 0.15, family: 0.75, student: 0.10, tourist: 0 },
    kojo: { office: 0.60, family: 0.30, student: 0.10, tourist: 0 },
  },
  cal: { office: 'office', shogyo: 'shoten', hanka: 'kanko', shoten: 'shoten', jutaku: 'jutaku', kojo: 'office' },
  // 4.5 版0.6：昼の重み L は候補地ごと（day・food から）。kappa＝夜の外食の効き（初め0.6、幅0.3〜1.0）、foodMed＝全候補地の food の中央値
  kappa: 0.6, foodMed: 0.0708, Lmode: 'mesh', // Lmode 'attr05' は版0.5 の属性の表（比べるためだけ）
  L05: { office: 0.75, shogyo: 0.55, hanka: 0.30, shoten: 0.50, jutaku: 0.35, kojo: 0.85 },
  pRef: { office: 900, shogyo: 900, hanka: 950, shoten: 850, jutaku: 850, kojo: 800 },
  pRefFixed: true,
  // 4.3 ライバル
  lamTier: { 1: 0.3, 2: 0.5, 3: 0.8, 4: 1.1, 5: 1.5, 6: 2.0, 8: 2.6 },
  lamAttr: { hanka: 1.4, shogyo: 1.2, office: 1.0, shoten: 1.0, jutaku: 0.6, kojo: 0.4 },
  lamCap: 5, lamMul: 1, countMode: 'pm1', pm: [0.2, 0.6, 0.2],
  w: { hanka: [0.4, 0.4, 0.2], office: [0.5, 0.3, 0.2], shogyo: [0.5, 0.3, 0.2], shoten: [0.3, 0.3, 0.4], jutaku: [0.3, 0.3, 0.4], kojo: [0.3, 0.3, 0.4] },
  // 4.3 版0.6：開店のあとの参入 p＝p0×λ＋p1×s（初め p0 0.01・p1 0.08、幅 p0 0.005〜0.02・p1 0.03〜0.15）。sameType：自店と同じ型の確率。ownType：自店の型の読み
  p0: 0.01, p1: 0.08, sTarget: 44, sameType: 0.5, ownType: 'shinise', entry: true,
  shiniseLunch: 0.3, // 老舗の3割は昼だけ（4.5）
  // 4.4 家賃
  R0: 28000, b: 0.25, floor: 13000, rentSpread: 0.2,
  // 4.5 営業時間
  split: true, capLunch: 0.45,
  // 4.5 版0.6：閉めて減る費用。saveMode 'hours'（設計：パート1人は 20万×閉めた時間÷9、2人は20万、光熱の固定も時間の割合）・'flat'（版0.5：月 save 円）・'slot'（検査役の試し：パート1人でも閉めた時間帯の給料20万が全部減る＝パートがその時間帯だけ入る形）
  saveMode: 'hours', hoursL: 4, hoursN: 5, save: 160000,
  // 4.7 常連の倍率 [retain, churn]
  ret: { jutaku: [1.3, 0.8], shoten: [1.2, 0.85], shogyo: [1.0, 1.0], office: [0.9, 1.1], hanka: [0.7, 1.25], kojo: [1.1, 0.9] },
  // 4.2 較正：基準の候補地（段3・〜500m・商店街）・老舗1軒（通し）・平均の店の3年目の売れた客 44人/日
  refRivals: ['shinise'], target: 44,
};
// 属性 → いまの AREAS のキー（4.8 の読み替え：家賃の表のキー・看板の倍率だけに使う。客層・暦は 4.1 の表で上書き）
const KEY = { hanka: 'ekimae', shogyo: 'ekimae', office: 'ekimae', shoten: 'shotengai', jutaku: 'jutaku', kojo: 'jutaku' };
const sites = T.sites.map((s) => ({ ...s, tier: ST[s.st].tier, foot: ST[s.st].foot, riders: ST[s.st].riders, stName: ST[s.st].name }));
// day のない候補地は属性の day の中央値（4.5）
const med = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const dayMed = {}; for (const t of Object.keys(DEF.attr)) dayMed[t] = med(sites.filter((s) => s.type === t && s.day != null).map((s) => s.day));
for (const s of sites) { s.dayFilled = s.day == null; if (s.day == null) s.day = dayMed[s.type]; }
// 昼の重み L（4.5 版0.6）
function Lof(s, P) {
  if (P.Lmode === 'attr05') return P.L05[s.type];
  let dd = s.day; if (P.Lmode === 'meshAdj' && P.nu) dd = dd * (1 - P.nu * s.food) / (dd * (1 - P.nu * s.food) + (1 - dd));
  const D_ = dd, Nt = Math.max(0.05, (1 - dd) + P.kappa * (s.food / P.foodMed - 1));
  return D_ / (D_ + Nt);
}
// 閉めて減る費用（月）：closed＝'night'（昼だけで営業）か 'lunch'（夜だけで営業）
function saveOf(P, parts, closed) {
  const h = closed === 'night' ? P.hoursN : P.hoursL, frac = h / (P.hoursL + P.hoursN);
  if (P.saveMode === 'flat') return P.save;
  const wage = C('wagePart');
  const lab = P.saveMode === 'slot' ? wage : parts >= 2 ? wage : wage * frac;
  return lab + C('utilFixed') * frac;
}
const distIdx = (w) => (w <= 200 ? 0 : w <= 500 ? 1 : 2);
const Fsite = (s, P) => P.tier[s.tier] * P.dist[distIdx(s.walk)] * P.attr[s.type];
const rentOf = (s, P, u = 0) => Math.max(P.floor, P.R0 * Math.pow(s.price / 1e7, P.b)) * (1 + P.rentSpread * u);
const lamOf = (s, P) => P.lamTier[s.tier] * P.lamAttr[s.type] * P.lamMul;
function poisson(rng, lam) { const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= rng(); } while (p > L); return k - 1; }
const pickType = (rng, w) => { const x = rng(); return x < w[0] ? 'cheap' : x < w[0] + w[1] ? 'kodawari' : 'shinise'; };
// 開店の前のくじ：軒数（中心±1）・型・営業時間（老舗の3割は昼だけ）
function drawRivals(s, seed, P, voidSite) {
  const rng = D.rng(seed), lam = lamOf(s, P), c = Math.max(P.cMin || 0, Math.round(lam)); // cMin：中心の下限（検査役の試し。設計にない）
  if (voidSite) return []; // K2：競合の空白（開店の前は0軒）
  let n;
  if (P.countMode === 'poisson') n = poisson(rng, lam);
  else if (P.countMode === 'round') n = c;
  else { const x = rng(); n = x < P.pm[0] ? c - 1 : x < P.pm[0] + P.pm[1] ? c : c + 1; }
  n = Math.max(0, Math.min(P.lamCap, n));
  const out = []; for (let i = 0; i < n; i++) { const t = pickType(rng, P.w[s.type]); out.push({ type: t, lunchOnly: t === 'shinise' && rng() < P.shiniseLunch }); }
  return out;
}
const idle = (parts, price = 850) => (W) => { const p = Wd.policy0(W, null, { neutral: true }); for (const k of Wd.TIME_KEYS) p[k] = false; return { ...p, price, parts, family: 0, map: true, line: false, prep: 'mid', flyer: 0, borrow: false }; };
const BIG = 1e15;
function mkRival(spec, k) { const r = RV.make(spec.type, k); r.lunchOnly = !!spec.lunchOnly; r.cash = BIG; return r; }
function makeWorld(attr, Pabs, rivals, eps, rentPerTsubo, P) {
  const key = KEY[attr];
  const W = Wd.create({ seed: 0, area: key }); const a = W.town.areas[key];
  a.mix = { ...P.mix[attr] }; a.cal = P.cal[attr];
  a.potentialMul = 1; a.P = Pabs; if (eps) a.epsScale = eps;
  a.pRef = P.pRefFixed ? P.pRef[attr] : C('price0');
  if (P.V0 != null) a.V0 = P.V0; // 外の選択（2章で「変えないもの」。検査役の試しだけ）
  W.rivals = rivals.map((r) => JSON.parse(JSON.stringify(r))); W.events = [];
  W.otherFixed = C('otherFixed');
  W.rentMul = rentPerTsubo / C('rentPerTsubo')[key];
  return W;
}
// coef を一時的に変える（席と人の上限・常連の倍率）
const T0 = { capBy: C('capBy').slice(), capSeat: C('capSeat'), retain: C('retain'), churn: C('churn'), pRefStep: C('pRefStep') };
function setCap(mul) { C.table.capBy.v = T0.capBy.map((x) => x * mul); C.table.capSeat.v = T0.capSeat * mul; }
function setRet(attr, P, over) { const m = over || P.ret[attr] || [1, 1]; C.table.retain.v = T0.retain * m[0]; C.table.churn.v = T0.churn * m[1]; }
function restore() { C.table.capBy.v = T0.capBy.slice(); C.table.capSeat.v = T0.capSeat; C.table.retain.v = T0.retain; C.table.churn.v = T0.churn; C.table.pRefStep.v = T0.pRefStep; }
// 1つの候補地・1つのくじを36か月（期待値：週の揺れ・札・行事なし。noise:true で週の揺れあり）。昼と夜を2つの世界で回し、店の固定費は1回だけ数える。
// o.L：その候補地の昼の重み。返す値：3年目の 通し・昼だけ・夜だけ の営業利益（年）、売れた客/日（昼・夜）、需要/日、1年目の売れた客/日、
//   ライバルの数（開店の前 n0・3年目の初め r24・3年目の終わり rivalsEnd・3年目にずっと0軒 zero3）、参入の数（λ の分と成功の分の内訳はくじの順で見分けられないので、p の平均だけ）
function runSite(o) {
  const { attr, Pabs, rivals, eps, rent, P } = o, parts = o.parts || 1;
  const L = P.split ? o.L : 1;
  const erng = D.rng(o.entrySeed || 1);
  let nid = rivals.length;
  const rl = rivals.map((r, k) => mkRival(r, k));
  const capMul = o.capMul || 1;
  let xl = makeWorld(attr, Pabs * L + (o.addL || 0), rl, eps, rent * capMul, P);
  let xn = P.split ? makeWorld(attr, Pabs * (1 - L) + (o.addN || 0), rl.filter((r) => !r.lunchOnly), eps, rent * capMul, P) : null;
  const cash = Object.fromEntries(rl.map((r) => [r.id, RV.TYPES[r.type].cash]));
  const y = { opL: 0, opN: 0, fixed: 0, NL: 0, NN: 0, demL: 0, demN: 0, N1: 0, lost: 0, entries: 0, pSum: 0, sSum: 0, zero3: true, r24: 0, op1: 0, op2: 0, entryAt: [] };
  setRet(attr, P, o.retOver); if (P.pRefFixed) C.table.pRefStep.v = 0; else C.table.pRefStep.v = T0.pRefStep;
  const pol = idle(parts, P.myPrice || 850), opts = (k) => ({ noise: !!P.noise, noCards: true, noFactors: true, rng: D.rng(90001 + k + (o.noiseSeed || 0)) });
  const hist = []; let Rnow = 3; let pend = []; const hrng = D.rng(((o.entrySeed || 1) * 7 + 3) >>> 0);
  const openN = () => xl.rivals.filter((r) => r.open !== false).length;
  for (let k = 0; k < 36; k++) {
    // 開店のあとの参入（版0.6：p＝p0×λ＋p1×s、上限5。乱数は毎月同じ数だけ引く＝置き値を変えてもくじの並びはそろう）
    // 論証検査役の追加：予兆の遅れの間に積んだ参入を、着いた月に入れる
    if (pend.length) { for (const q of pend.filter((q) => q.at <= k)) { if (openN() < P.lamCap) { xl.rivals.push(q.r); if (xn && !q.lo) xn.rivals.push(JSON.parse(JSON.stringify(q.r))); y.entries++; y.entryAt.push(k); } } pend = pend.filter((q) => q.at > k); }
    if (P.entry) {
      const u = erng(), u2 = erng(); const tyW = pickType(erng, P.w[attr]); const ul = erng(); const uh = hrng();
      const last = hist.slice(-3), avg = last.length ? last.reduce((t, v) => t + v, 0) / last.length : 0;
      const sc = Math.min(1, Math.max(0, (avg - P.sTarget) / P.sTarget)) * (Rnow / 3);
      const p = (P.p0 * o.lam + P.p1 * sc * (P.whiteSpace && openN() + pend.length === 0 ? 1 + P.whiteSpace : 1)) * (o.entryMul == null ? 1 : o.entryMul); y.pSum += p; y.sSum += sc;
      if (openN() + pend.length < P.lamCap && u < p) {
        const ty = u2 < P.sameType ? P.ownType : tyW; const lo = ty === 'shinise' && ul < P.shiniseLunch;
        const r = mkRival({ type: ty, lunchOnly: lo }, nid++); r.id = 'e' + r.id; cash[r.id] = RV.TYPES[ty].cash;
        const hit = P.entryHit === 'pins' ? uh < 1 / Math.max(1, o.npins || 1) : P.entryHit === 'decay' ? uh < (o.decayHit == null ? 1 : o.decayHit) : true; // 'pins'：駅のピンのどれかに入る。自店の市場に入るのは 1/npins（ほかのピンに入った分は自店に効かないと置く＝弱い側の端）
        if (!hit) y.entriesElsewhere = (y.entriesElsewhere || 0) + 1;
        else if (P.entryDelay) pend.push({ at: k + P.entryDelay, r, lo });
        else { xl.rivals.push(r); if (xn && !lo) xn.rivals.push(JSON.parse(JSON.stringify(r))); y.entries++; y.entryAt.push(k); }
      }
    }
    if (k === 24) y.r24 = openN();
    if (o.hook) o.hook(k, xl, xn);
    setCap((P.split ? P.capLunch : 1) * capMul * (o.capMulL || 1));
    const a = Wd.month(xl, pol(xl), opts(k)); xl = a.W;
    let b = null; if (xn) { setCap((1 - P.capLunch) * capMul); b = Wd.month(xn, pol(xn), opts(k)); xn = b.W; }
    setCap(1);
    if (P.pRefFixed) { xl.town.areas[KEY[attr]].pRef = P.pRef[attr]; if (xn) xn.town.areas[KEY[attr]].pRef = P.pRef[attr]; }
    // ライバルの口座：昼と夜の世界の損益を足し、固定費は1回だけ。-300万で両方の世界から撤退（rivals.settle と同じ線）
    for (const r of xl.rivals) {
      if (r.open === false) continue; const TT = RV.TYPES[r.type];
      const rn = xn ? xn.rivals.find((q) => q.id === r.id) : null;
      const fx = TT.labor + TT.rent + 150000 + C('utilFixed');
      const tot = (r.lastOp || 0) + (rn && rn.open !== false ? (rn.lastOp || 0) + fx : 0);
      cash[r.id] += tot; r.cash = BIG; if (rn) rn.cash = BIG;
      if (cash[r.id] < -3000000) { r.open = false; if (rn) rn.open = false; }
    }
    const Nm = a.res.N + (b ? b.res.N : 0); hist.push(Nm);
    Rnow = b ? (a.res.R * a.res.N + b.res.R * b.res.N) / Math.max(1e-9, a.res.N + b.res.N) : a.res.R;
    const fixed = a.res.labor + a.res.rent + C('utilFixed') + a.res.other + a.res.dep + a.res.ads;
    const opm = a.res.op + (b ? b.res.op + fixed : 0);
    if (k < 12) { y.N1 += Nm / 12; y.op1 += opm; } else if (k < 24) y.op2 += opm;
    if (k >= 24) { if (openN() > 0) y.zero3 = false; y.opL += a.res.op; y.opN += b ? b.res.op : 0; y.fixed += fixed; y.NL += a.res.N / 12; y.NN += b ? b.res.N / 12 : 0; y.demL += a.res.demand / 12; y.demN += b ? b.res.demand / 12 : 0; y.lost += (a.res.lost + (b ? b.res.lost : 0)) / 12; }
  }
  restore();
  y.saveL = saveOf(P, parts, 'night') * 12; y.saveN = saveOf(P, parts, 'lunch') * 12;
  y.thru = xn ? y.opL + y.opN + y.fixed : y.opL; y.lunch = y.opL + y.saveL; y.night = xn ? y.opN + y.saveN : -Infinity;
  y.N = y.NL + y.NN; y.dem = y.demL + y.demN; y.rivalsEnd = openN(); y.n0 = rivals.length; y.R = Rnow;
  y.endTypes = xl.rivals.filter((r) => r.open !== false).map((r) => r.type[0] + (r.lunchOnly ? 'L' : '')).sort().join('') || '0';
  return y;
}
// 4.2 の較正：基準の候補地（段3・〜500m・商店街・老舗1軒・通し）で、3年目の売れた客（昼＋夜）＝target になる P_ref（F=1 あたり）を二分法で。
// 基準の候補地の L は、商店街の候補地の L の中央値（版0.6 で属性の L の表がなくなったので。検査役の読み）。参入なし。
function calibrate(P) {
  const attr = 'shoten', Fb = P.tier[3] * P.dist[1] * P.attr.shoten;
  const Lref = P.Lref != null ? P.Lref : med(sites.filter((s) => s.type === 'shoten').map((s) => Lof(s, P)));
  const W0 = makeWorld(attr, 1, P.refRivals.map((t, k) => mkRival({ type: t }, k)), null, 12000, P);
  const ref = { id: 'ref', price: P.myPrice || 850, R: 3, A: 0, L: 0, bowl: D.bowl.create(D.bowl.presets[0].spec), parts: 1, family: 0 };
  const rs = (r) => ({ id: r.id, price: r.price, R: r.R, A: r.A, L: r.L, bowl: r.bowl, type: r.type, Q: r.Q, rival: true, open: true });
  const sh = Wd.sharesFor(W0, [ref, ...W0.rivals.map(rs)], { neutralFit: true })[0];
  const eps = 1 / Math.max(0.5, 1 - sh);
  if (P.refMode === 'mix') return calibrateMix(P, attr, Fb, Lref, W0, ref, rs);
  let lo = 10, hi = 5000;
  for (let i = 0; i < 34; i++) { const mid = (lo + hi) / 2; const y = runSite({ attr, Pabs: mid * Fb, rivals: P.refRivals.map((t) => ({ type: t })), eps, rent: 12000, P: { ...P, entry: false, noise: false }, lam: 0, L: Lref }); if (y.N < P.target) lo = mid; else hi = mid; }
  return { Pref: (lo + hi) / 2, eps, Fb, shRef: sh, Lref };
}

// 版0.7.1 の試し：基準の候補地のくじ（軒数 c−1・c・c+1 を pm の確率、型は商店街の重み、老舗は昼だけ shiniseLunch）を全部並べ、
// 重みつきの中央値が target になる P_ref。eps は自店の割合の重みつきの平均から。demandSignal があれば、くじごとの潜在客の倍率も掛ける。
function refCombos(P) {
  const lam = P.lamTier[3] * P.lamAttr.shoten * P.lamMul, c = Math.round(lam), w = P.w.shoten;
  const opt = [['cheap', false, w[0]], ['kodawari', false, w[1]], ['shinise', true, w[2] * P.shiniseLunch], ['shinise', false, w[2] * (1 - P.shiniseLunch)]];
  const out = [];
  [[c - 1, P.pm[0]], [c, P.pm[1]], [c + 1, P.pm[2]]].forEach(([n0, pn]) => {
    const n = Math.max(0, Math.min(P.lamCap, n0));
    const rec = (k, acc, pw) => { if (k === n) { out.push({ rivals: acc, w: pn * pw, n }); return; } for (const [t, lo, q] of opt) rec(k + 1, acc.concat([{ type: t, lunchOnly: lo }]), pw * q); };
    rec(0, [], 1);
  });
  return { combos: out, lam, c };
}
function signalMul(n, lam, P) {
  if (!P.demandSignal) return 1;
  const c = Math.round(lam), m = (k) => Math.pow((Math.max(0, Math.min(P.lamCap, k)) + 1) / (c + 1), P.demandSignal);
  const E = P.pm[0] * m(c - 1) + P.pm[1] * m(c) + P.pm[2] * m(c + 1);
  return m(n) / E;
}
function calibrateMix(P, attr, Fb, Lref, W0, ref, rs) {
  const { combos, lam } = refCombos(P);
  let shm = 0; for (const cb of combos) { const W1 = makeWorld(attr, 1, cb.rivals.map((r, k) => mkRival(r, k)), null, 12000, P); shm += cb.w * Wd.sharesFor(W1, [ref, ...W1.rivals.map(rs)], { neutralFit: true })[0]; }
  const eps = 1 / Math.max(0.5, 1 - shm);
  const wmed = (pairs) => { const a = pairs.slice().sort((x, y) => x[0] - y[0]); const tot = a.reduce((t, x) => t + x[1], 0); let acc = 0; for (const [v, ww] of a) { acc += ww; if (acc >= tot / 2) return v; } return a[a.length - 1][0]; };
  let lo = 10, hi = 5000;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2;
    const pairs = combos.map((cb) => [runSite({ attr, Pabs: mid * Fb * signalMul(cb.n, lam, P), rivals: cb.rivals, eps, rent: 12000, P: { ...P, entry: false, noise: false }, lam: 0, L: Lref }).N, cb.w]);
    if (wmed(pairs) < P.target) lo = mid; else hi = mid; }
  return { Pref: (lo + hi) / 2, eps, Fb, shRef: shm, Lref, combos: combos.length };
}
// 置き値の上書き：JSON の浅い上書き＋表の部分の上書き
function params(over = {}) {
  const P = JSON.parse(JSON.stringify(DEF)); P.dist = DEF.dist.slice();
  for (const [k, v] of Object.entries(over)) { if (v && typeof v === 'object' && !Array.isArray(v) && P[k] && typeof P[k] === 'object' && !Array.isArray(P[k])) P[k] = { ...P[k], ...v }; else P[k] = v; }
  return P;
}
module.exports = { signalMul, refCombos, D, Wd, RV, C, T, ST, DEF, KEY, sites, Fsite, rentOf, lamOf, drawRivals, makeWorld, runSite, calibrate, params, restore, mkRival, T0, Lof, saveOf, med, dayMed, pickType };
