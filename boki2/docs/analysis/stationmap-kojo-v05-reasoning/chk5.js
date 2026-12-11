// 論証の検査（版0.5）の数え直しの台本。draft の out5/・out4/ の出力を読むだけ（書き換えない）。
// 使い方：node chk5.js [追加の出力のフォルダ…] > chk5.md
// 書き手の table5.md・exp5.md に依らず、SUMMARY5・SUMMARY3・⑬ の行から直接数える。
const fs = require('fs');
const path = require('path');
const DR = path.join(__dirname, '..', 'stationmap-kojo-draft');
const D5 = path.join(DR, 'out5'); const D4 = path.join(DR, 'out4');
const EXTRA = process.argv.slice(2);
const SPANS = ['s214', 's45', 's65', 's79']; const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'];
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const tag = (txt, t) => { if (!txt) return null; const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const c13 = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith('⑬ 1つの世界の上位50')); if (!l) return null; const m = l.match(/ライバル1軒以上 ([\d/]+)/); return m ? m[1].split('/').map(Number) : null; };
const c13p = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith("⑬'（直しの案）")); if (!l) return null; const m = l.match(/寄り方 ([\d.]+)/); return m ? +m[1] : null; };
const c11off = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith('⑪ 属性ごと')); if (!l) return null; const m = l.match(/office (\d+)\/(\d+)/); return m ? +m[1] : null; };
const med = (a) => { const b = a.filter((v) => v != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const P = (...x) => console.log(...x);
// 基準
const base = {};
for (const g of ['K0', 'KO2']) for (const s of SPANS) for (const so of SEEDS) {
  const t = rd(path.join(D4, `P_${g}_${s}_so${so}.txt`)); const s3 = tag(t, 'SUMMARY3');
  base[`${g}_${s}_${so}`] = { c11: Object.fromEntries(Object.entries(s3.c12a ? {} : {}).concat(Object.entries((tag(t, 'SUMMARY') || {}).c11 || {}))), passB: s3.passB, wTop: s3.wTop, c13: c13(t), lift: c13p(t), off: c11off(t) };
}
// 出力
const runs = {};
const load = (dir) => { for (const f of fs.readdirSync(dir)) { const m = f.match(/^([ABXR]_.+)_(s\d+)_so(\d+)\.txt$/); if (!m) continue; const t = rd(path.join(dir, f)); const s5 = tag(t, 'SUMMARY5'); if (!s5) continue; s5.c13 = c13(t); s5.lift = c13p(t); s5.off = c11off(t); (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = s5; } };
load(D5); for (const d of EXTRA) load(d);
const grps = Object.keys(runs).sort();
P('# 論証の検査（版0.5）の数え直し（台本 chk5.js。読むのは out5/・out4/ と追加の出力の SUMMARY5・SUMMARY3・⑬・⑪ の行だけ）');
P('');
P(`- 読んだ組：${grps.length}・列：${grps.reduce((t, g) => t + Object.keys(runs[g]).length, 0)}`);
P('');
// 1. 数え直し（J）
P('## 1. 数え直し：20列のうち ○ の数（書き手の table5.md 2章と突き合わせるため）');
P('');
P('| 組 | 列 | ⑪k | ⑪m | H1m | H2m（判定なし） | H1w | 4本（H1w を除く） | M の数 中央・最小〜最大 | M の利益の中央の KO2 との差（中央） |');
P('|---|---|---|---|---|---|---|---|---|---|');
const z = {}; for (const s of ['s79', 's214']) { const t = rd(path.join(D5, `Z_KO2_${s}.txt`)); z[s] = tag(t, 'SUMMARY5'); }
for (const g of grps) {
  const v = Object.values(runs[g]); const c = (k) => v.filter((s5) => s5.pass5[k] === true).length;
  const nn = v.filter((s5) => s5.pass5.H2m === null).length; const mt = v.map((s5) => s5.mTop);
  const a4 = v.filter((s5) => ['⑪k', '⑪m', 'H1m', 'H2m'].every((k) => s5.pass5[k] === true)).length;
  P(`| ${g} | ${v.length} | ${c('⑪k')} | ${c('⑪m')} | ${c('H1m')} | ${c('H2m')}（${nn}） | ${c('H1w')} | ${a4} | ${med(mt)}・${Math.min(...mt)}〜${Math.max(...mt)} | — |`);
}
P('');
// 2. H1w は M の仕組みで動くか
P('## 2. H1w は M の仕組みで動くか（列ごとに KO2 の基準の wTop≦3 と同じかを数える）');
let same = 0, diff = 0; const diffs = [];
for (const g of grps) for (const [k, s5] of Object.entries(runs[g])) { const b = base[`KO2_${k}`]; if (!b) continue; const bp = b.wTop <= 3; if (bp === s5.pass5.H1w) same++; else { diff++; diffs.push(`${g}_${k}(wTop ${b.wTop}→${s5.wTop})`); } }
P(`- 同じ ${same}・違う ${diff}${diffs.length ? '：' + diffs.join('、') : ''}`);
P(`- KO2 の基準の 2.14 の wTop：${SEEDS.map((so) => base[`KO2_s214_${so}`].wTop).join('・')}（線 3 以下）`);
P('');
// 3. ⑬ の余白
P('## 3. ⑬（どの世界も25以上）の余白：12の世界の最小');
P('');
P('| 段の比 | seed | K0 の最小 | KO2 の最小 | K0 の ⑬ |');
P('|---|---|---|---|---|');
for (const s of SPANS) for (const so of SEEDS) { const a = base[`K0_${s}_${so}`], b = base[`KO2_${s}_${so}`]; P(`| ${SPANL[s]} | ${so} | ${Math.min(...a.c13)} | ${Math.min(...b.c13)} | ${a.passB['⑬'] ? '○' : '×'} |`); }
P('');
P('### 3.1 ⑬ が「K0 と対で壊れた」列の、その列の最小（組ごと）');
P('');
P('| 組 | 壊れた列（段の比/seed：最小、K0 の最小） |');
P('|---|---|');
for (const g of grps) { const L = []; for (const [k, s5] of Object.entries(runs[g])) { const b = base[`K0_${k}`]; if (b && b.passB['⑬'] && !s5.passB['⑬']) L.push(`${k}:${Math.min(...s5.c13)}(K0 ${Math.min(...b.c13)})`); } if (L.length) P(`| ${g} | ${L.join(' ')} |`); }
P('');
P('### 3.2 ⑪5（オフィスの上位30%が106の10%＝11以上）の余白：K0・KO2 の office の数');
P('');
P(SPANS.map((s) => `- ${SPANL[s]}：K0 ${SEEDS.map((so) => base[`K0_${s}_${so}`].off).join('・')}／KO2 ${SEEDS.map((so) => base[`KO2_${s}_${so}`].off).join('・')}`).join('\n'));
P('');
// 4. 当てはめのやり直し（4本の形）
const lok = (v) => v != null && v >= 0.5 && v <= 1.5;
const judge = (g, useH1w, mode) => {
  const R = runs[g]; const keys = ['⑪k', '⑪m', 'H1m', 'H2m', ...(useH1w ? ['H1w'] : [])];
  const ok = (s5) => s5 && keys.every((k) => s5.pass5[k] === true);
  const broke = (s, so) => { const b = base[`K0_${s}_${so}`]; const s5 = R[`${s}_${so}`]; if (!b || !s5) return null;
    return CHK.filter((c) => { if (!(b.passB[c] && !s5.passB[c])) return false; if (c === '⑬' && mode === 'no13') return false; if (c === '⑬' && mode === 'tol1') return Math.min(...s5.c13) < Math.min(...b.c13) - 1; if (c === '⑬' && mode === 'p13') return false; return true; }).concat(mode === 'p13' && lok(b.lift) && !lok(s5.lift) ? ["⑬'"] : []); };
  let all = 0; const sp = [];
  for (const s of SPANS) { const a = R[`${s}_6`]; const aBr = broke(s, 6); const nOk = SEEDS.filter((so) => ok(R[`${s}_${so}`])).length; const nBr = SEEDS.filter((so) => { const b = broke(s, so); return b && b.length; }).length;
    const pa = ok(a) && aBr && !aBr.length, pb = nOk >= 3, pc = nBr <= 2 && aBr && !aBr.length; if (pa && pb && pc) { all++; sp.push(SPANL[s]); } }
  return all === 4 ? '通る' : sp.length ? `しだい(${sp.join('・')})` : '通らない'; };
P("## 4. 当てはめのやり直し（4本＝H1w を除く／5本）。⑬ の数え方を4通り：書き手のまま／⑬ を壊れに数えない／⑬ は K0 の最小より2以上下がったときだけ壊れ／⑬ の代わりに台本に元からある直しの案 ⑬'（上位50の0軒の寄り方 0.5〜1.5）で壊れを数える");
P('');
P("| 組 | 4本・書き手のまま | 4本・⑬なし | 4本・⑬ 余白1 | 4本・⑬' | 5本・書き手のまま | 5本・⑬なし |");
P('|---|---|---|---|---|---|---|');
const cnt = { a: 0, b: 0, c: 0, d: 0 };
for (const g of grps) { const r = [judge(g, false, 'as'), judge(g, false, 'no13'), judge(g, false, 'tol1'), judge(g, false, 'p13'), judge(g, true, 'as'), judge(g, true, 'no13')]; if (r[0] === '通る') cnt.a++; if (r[1] === '通る') cnt.b++; if (r[2] === '通る') cnt.c++; if (r[3] === '通る') cnt.d++; P(`| ${g} | ${r.join(' | ')} |`); }
P('');
P(`- 4本で「通る」の組の数：書き手のまま ${cnt.a}・⑬なし ${cnt.b}・⑬ 余白1 ${cnt.c}・⑬' ${cnt.d}`);
P(`- ⑬' の寄り方（K0、段の比ごとの5 seed）：` + SPANS.map((s) => `${SPANL[s]} ` + SEEDS.map((so) => base[`K0_${s}_${so}`].lift).join('・')).join('／'));
{ const L = []; for (const g of grps) { const v = Object.values(runs[g]).map((s5) => s5.lift).filter((x) => x != null); L.push(`${g} ${Math.min(...v).toFixed(2)}〜${Math.max(...v).toFixed(2)}`); } P(`- ⑬' の寄り方の範囲（組ごと、20列）：` + L.join('・')); }
P('');
// 5. 名の固定は基準の差の順で決まるか
P('## 5. M の勝つ名は KO2 の基準の利益の順で決まるか（Z_KO2 の SUMMARY5 の mSites の利益の順と、各組の20列で上位30%に入った列の数）');
P('');
const order = {}; for (const s of ['s79', 's214']) order[s] = z[s].mSites.slice().sort((a, b) => b.op - a.op).map((o) => o.town);
P(`- KO2・7.9・seed 6 の M の利益の順（上から6）：${z.s79.mSites.slice().sort((a, b) => b.op - a.op).slice(0, 6).map((o) => `${o.town} ${o.op}`).join('・')}（線 ${z.s79.topLine}）`);
P(`- KO2・2.14・seed 6 の M の利益の順（上から6）：${z.s214.mSites.slice().sort((a, b) => b.op - a.op).slice(0, 6).map((o) => `${o.town} ${o.op}`).join('・')}（線 ${z.s214.topLine}）`);
P('');
P('| 組 | 20列で入った列の数の多い名（上から4） | その名の KO2・7.9 の基準の順位 |');
P('|---|---|---|');
for (const g of grps) { const c = {}; for (const s5 of Object.values(runs[g])) for (const n of s5.mNames) c[n] = (c[n] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4); if (!top.length) continue; P(`| ${g} | ${top.map(([n, v]) => `${n} ${v}`).join('・')} | ${top.map(([n]) => order.s79.indexOf(n) + 1).join('・')} |`); }
P('');
// 6. 名を覚える規則の当たり
P('## 6. 名を覚える規則：seed 6 で上位30%の世界の数が多い M の2か所を覚えて、seed 18〜54 の同じ段の比で選んだときに上位30%に入る世界の割合（perM÷12 の平均）と、M を無作為に選んだ当たり hitM');
P('');
P('| 組 | 段の比 | 覚えた2か所 | 覚えた規則の当たり（seed 18〜54） | hitM の中央（seed 18〜54） |');
P('|---|---|---|---|---|');
for (const g of grps) { if (!/(m1_mid|m2_mid|m4_hi|m7_mid|m8_mid|m9_lo|m4m7|m8_k0|X_)/.test(g)) continue; for (const s of SPANS) { const a = runs[g][`${s}_6`]; if (!a) continue; const two = Object.entries(a.perM).sort((x, y) => y[1] - x[1]).slice(0, 2).map(([n]) => n);
  const h = [], hm = []; for (const so of SEEDS.slice(1)) { const b = runs[g][`${s}_${so}`]; if (!b) continue; h.push(two.reduce((t, n) => t + (b.perM[n] || 0), 0) / 24 * 100); hm.push(b.hitM); }
  P(`| ${g} | ${SPANL[s]} | ${two.join('・')} | ${h.length ? Math.round(h.reduce((t, x) => t + x, 0) / h.length) : '—'}% | ${med(hm)}% |`); } }
P('');
// 7. m8 中 の 2.14 の余白
P('## 7. m8 の点ごとの 2.14 の M の上位30%の数と、線との差が ±20万の M の数（脆さ）');
P('');
P('| 組 | seed | M の上位30% | 線（万） | 線との差が −20〜+20万の M（名と差） |');
P('|---|---|---|---|---|');
for (const g of grps) { if (!/m8/.test(g) || /^B_/.test(g)) continue; for (const so of SEEDS) { const a = runs[g][`s214_${so}`]; if (!a) continue; const near = a.mSites.filter((o) => Math.abs(o.op - a.topLine) <= 20).map((o) => `${o.town} ${o.op - a.topLine > 0 ? '+' : ''}${o.op - a.topLine}`); P(`| ${g} | ${so} | ${a.mTop} | ${a.topLine} | ${near.join('・') || '—'} |`); } }
P('');
// 8. 営業時間を選ぶと M は増えるか（SUMMARY の kTopBest−kTopBestW＝湾岸でない工場のうち、営業時間も選ぶ利益で上位30%）
P('## 8. 営業時間も選ぶ利益で数えた M の上位30%（SUMMARY の kTopBest − kTopBestW）と、通しの M（mTop）。20列の中央・最小〜最大');
P('');
const sum1 = (txt) => tag(txt, 'SUMMARY');
const bestM = {}; const rdRun = (dir, g, k) => rd(path.join(dir, `${g}_${k}.txt`));
P('| 組 | 通しの M | 営業時間も選ぶ M |');
P('|---|---|---|');
{ const a = [], b = []; for (const s of SPANS) for (const so of SEEDS) { const t = rd(path.join(D4, `P_KO2_${s}_so${so}.txt`)); const s1 = sum1(t); const s3 = tag(t, 'SUMMARY3'); a.push(s3.rTop); b.push(s1.kojo.kTopBest - s1.kojo.kTopBestW); }
  P(`| KO2（out4） | ${med(a)}・${Math.min(...a)}〜${Math.max(...a)} | ${med(b)}・${Math.min(...b)}〜${Math.max(...b)} |`); }
for (const g of grps) { const a = [], b = []; for (const k of Object.keys(runs[g])) { let t = rd(path.join(D5, `${g}_${k.replace(/_(\d+)$/, '_so$1')}.txt`)); for (const d of EXTRA) if (!t) t = rd(path.join(d, `${g}_${k.replace(/_(\d+)$/, '_so$1')}.txt`)); const s1 = sum1(t); if (!s1) continue; a.push(runs[g][k].mTop); b.push(s1.kojo.kTopBest - s1.kojo.kTopBestW); }
  if (a.length) P(`| ${g} | ${med(a)}・${Math.min(...a)}〜${Math.max(...a)} | ${med(b)}・${Math.min(...b)}〜${Math.max(...b)} |`); }
P('');
// 9. m8 の暦の段差：ω＝k×(1−day) が 0.5 以上になる M の数
P('## 9. m8 の暦の段差：ω＝k×(1−day)≧0.5 で暦が住宅地に切り替わる M の数（day は js/data/tokyo23.js の値）');
global.window = global; require(path.join(__dirname, '../../../js/data/tokyo23.js'));
const TT = window.SIMDATA.tokyo23; const KD = require(path.join(DR, 'kojodata3.js'));
const Mnames = Object.keys(z.s79.mSites.reduce((o, x) => (o[x.town] = 1, o), {}));
const Msites = TT.sites.filter((s) => s.type === 'kojo' && Mnames.includes(s.town));
for (const k of [0.5, 0.625, 0.75, 0.875, 1.0]) { const hit = Msites.filter((s) => s.day != null && k * (1 - s.day) >= 0.5); P(`- k ${k}：${hit.length}/${Msites.length}（${hit.map((s) => `${s.town} ${s.day.toFixed(2)}`).join('・')}）`); }

// 10. 押し出しと壊れ（追加の組と、比べの A・B の組）：属性ごとの上位30%の数の KO2 との差（20列の中央・最小〜最大）と、K0 と対の壊れ（書き手の数え方）
P('');
P('## 10. 押し出し（KO2 の同じ列との差、中央・最小〜最大）と壊れ（K0 と対、書き手の数え方の列の数）');
P('');
P('| 組 | 商店街 | 住宅地 | 商業 | 壊れ（検査：列の数） |');
P('|---|---|---|---|---|');
const num = (v) => (typeof v === 'string' ? +v.split('/')[0] : v);
for (const g of grps.filter((g) => /^(X_|A_m4_hi|A_m7_hi|A_m8|B_m4m7|B_m4m8)/.test(g))) {
  const d = { shoten: [], jutaku: [], shogyo: [] }; const br = {};
  for (const [k, s5] of Object.entries(runs[g])) { const b = base[`KO2_${k}`]; const b0 = base[`K0_${k}`]; if (!b || !b.c11) continue;
    for (const a of Object.keys(d)) d[a].push(num(s5.c11[a]) - num(b.c11[a]));
    for (const c of CHK) if (b0.passB[c] && !s5.passB[c]) br[c] = (br[c] || 0) + 1; }
  const f = (a) => a.length ? `${med(a)}（${Math.min(...a)}〜${Math.max(...a)}）` : '—';
  P(`| ${g} | ${f(d.shoten)} | ${f(d.jutaku)} | ${f(d.shogyo)} | ${Object.entries(br).map(([c, n]) => c + ' ' + n).join('・') || 'なし'} |`); }
