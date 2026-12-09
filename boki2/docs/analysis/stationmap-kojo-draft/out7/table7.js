// 版0.7 の表（PLAN.md 13.1・13.5・13.6 を式に写す。出力の行を並べるだけ。手で写さない）
// 判定（broke・judge・push・memo1）は out6/table6.js の写し。違い：4本と ⑬・⑪5 を SUMMARY7 の並べ方（T・H・A・B）ごとに数える（PLAN 13.1）、
//   「勝てる」を2つの読み（上位＝上位30%・黒字＝12の世界の平均の利益＞0）で数える（決定㉑）、暗記 (i) に基準（同じ地図の KO2 の M 以外の属性の同じ測り方）を並べる（決定㉔）。
// 入力：out7/*.txt（SUMMARY5・SUMMARY6・SUMMARY7）。版0.6 の数え直し（13.4 の12組の確かめ）だけ out6・out5・検査役 v05 の出力と out4 の基準を読む。
// 使い方：node out7/table7.js > out7/table7.md
const fs = require('fs');
const path = require('path');
const D7 = __dirname, DR = path.join(D7, '..');
const D6 = path.join(DR, 'out6'), D5 = path.join(DR, 'out5'), D4 = path.join(DR, 'out4'), DX = path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out'), DXR = path.join(DR, '..', 'stationmap-kojo-v06-reasoning', 'out');
const SPANS = ['s214', 's45', 's65', 's79']; const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'];
const ATTR = ['kojo', 'shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const AJ = { shogyo: '商業', shoten: '商店街', jutaku: '住宅地', office: '事務所', hanka: '繁華街' };
const READS = ['T', 'A', 'B']; const RL = { T: 'T 通し', H: 'H 時間', A: 'A 打ち手', B: 'B 束' };
const WINS = ['top', 'pos']; const WL = { top: '上位', pos: '黒字' };
const MODES = ['as', 'tol2', 'p13']; const ML = { as: '書き手のまま', tol2: '余白2', p13: "⑬'" };
const MHALF = 9; // ⌊M÷2⌋（M＝18）
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const tag = (txt, t) => { if (!txt) return null; const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const med = (a) => { const b = a.filter((v) => v != null && !Number.isNaN(v)).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const fmt = (x) => (x == null ? '—' : Number.isInteger(x) ? String(x) : x.toFixed(Math.abs(x) < 10 ? 2 : 0));
const rng = (a) => { const b = a.filter((v) => v != null && !Number.isNaN(v)); return b.length ? `${fmt(med(b))}（${fmt(Math.min(...b))}〜${fmt(Math.max(...b))}）` : '—'; };
const num = (c) => Object.fromEntries(Object.entries(c || {}).map(([k, v]) => [k, +String(v).split('/')[0]]));
// ---- out7 を読む
const rec = (t) => { const s5 = tag(t, 'SUMMARY5'), s7 = tag(t, 'SUMMARY7'); if (!s5 || !s7) return null; const s6 = tag(t, 'SUMMARY6');
  const ids = s7.ids.split(','); const cnt = {}; const grp = {}; ids.forEach((id, i) => { cnt[id] = parseInt(s7.top30[i], 36); grp[id] = s7.grp[i]; });
  return { s5, s6, s7, passB: s5.passB, pass5: s5.pass5, perM: s5.perM, mSites: s5.mSites, hitM: s5.hitM, Pref: s7.Pref, cnt, grp, ids }; };
const runs = {};
const jobs = fs.readFileSync(path.join(D7, 'jobs7.txt'), 'utf8').split('\n').filter(Boolean).map((l) => l.split(' ')[0]);
const have = [], noS7 = [], errs = [];
for (const j of jobs) { const t = rd(path.join(D7, j + '.txt')); const e = rd(path.join(D7, j + '.err')); if (e && e.trim()) errs.push(j); if (!t) continue; const r = rec(t); if (!r) { noS7.push(j); continue; } have.push(j);
  const m = j.match(/^(.+)_(s\d+)_so(\d+)$/); (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = r; }
const outs = fs.readdirSync(D7).filter((f) => /_so\d+\.txt$/.test(f));
const notJob = outs.filter((f) => !jobs.includes(f.replace(/\.txt$/, '')));
// ---- 名の読み
const formOf = (g) => (/^F_/.test(g) ? '固定' : '較正');
const mapOf = (g) => (/^(F_)?T_/.test(g) ? 'stfix' : 'orig');
const candOf = (g) => g.replace(/^F_/, '').replace(/^T_/, '').replace(/^V_/, '');
const BASE = { orig: { K0: 'K0', KO2: 'KO2' }, stfix: { K0: 'T_K0', KO2: 'T_KO2' } };
const isBase = (g) => ['K0', 'KO2', 'T_K0', 'T_KO2'].includes(g);
const baseRun = (g, which, k) => (runs[BASE[mapOf(g)][which]] || {})[k];
// ---- 判定（並べ方 R・読み w・数え方 mode）
const ok4 = (r, R, w) => { if (!r) return false; const x = r.s7.read[R]; const h = x.H2raw || {};
  return (w === 'top' ? x.kTop : x.kPos) >= 3 && (w === 'top' ? x.mTop : x.mPos) >= 2 && x.mTop <= MHALF && h2(h); };
function h2(h) { return h.F != null && h.W != null && h.F * 100 < 85 && h.W * 100 < 85; } // 値がない列（M が上位30%に入らない）は×（SUMMARY5 の pass5 は null で、table6.js も○と数えない）
const p13 = (x) => Math.min(...x.c13) >= 25;
const lok = (v) => v != null && v >= 0.5 && v <= 1.5;
const broke = (g, s, so, mode, R) => { const k = `${s}_${so}`; const b = baseRun(g, 'K0', k), r = runs[g][k]; if (!b || !r) return null; const bx = b.s7.read[R], rx = r.s7.read[R];
  const L = CHK.filter((c) => c !== '⑪5' && c !== '⑬' && b.passB[c] && !r.passB[c]);
  if (bx.ok5 && !rx.ok5 && !NO115) L.push('⑪5');
  if (p13(bx) && !p13(rx)) { if (mode === 'as') L.push('⑬'); if (mode === 'tol2' && Math.min(...rx.c13) < Math.min(...bx.c13) - 1) L.push('⑬'); }
  if (mode === 'p13' && lok(bx.lift) && !lok(rx.lift)) L.push("⑬'");
  return L; };
let NO115 = false; // 12章だけ true（⑪5 を壊れから外して数える。PLAN-after 13.C）
const judge = (g, mode, R, w) => { const G = runs[g]; const sp = []; const det = [];
  for (const s of SPANS) { const aBr = broke(g, s, 6, mode, R); const nOk = SEEDS.filter((so) => ok4(G[`${s}_${so}`], R, w)).length; const nBr = SEEDS.filter((so) => { const b = broke(g, s, so, mode, R); return b && b.length; }).length;
    const pa = ok4(G[`${s}_6`], R, w) && aBr && !aBr.length, pb = nOk >= 3, pc = nBr <= 2 && aBr && !aBr.length; if (pa && pb && pc) sp.push(SPANL[s]); det.push(`${nOk}/${nBr}`); }
  let c12 = '—'; const S = SEEDS.filter((so) => { const b = baseRun(g, 'K0', `s79_${so}`); return b && b.passB['⑫a']; });
  if (SEEDS.every((so) => G[`s79_${so}`])) { if (S.length <= 2) c12 = `分けられない(${S.length})`; else { const x = S.filter((so) => !G[`s79_${so}`].passB['⑫a']).length; c12 = x > S.length / 2 ? `壊す(${x}/${S.length})` : `壊さない(${x}/${S.length})`; } }
  const v = sp.length === 4 && !/^壊す/.test(c12) ? '通る' : sp.length ? `しだい(${sp.join('・')})` : '通らない';
  return { v, sp, det: det.join(' '), c12, only214: sp.length === 3 && !sp.includes('2.14') };
};
const sym = (j) => (j.v === '通る' ? '○' : j.sp.length ? `△${j.sp.map((x) => x.replace('2.14', '2')).join(',')}` : '×');
// 押し出し：工場でない5属性の上位30%の数の、同じ地図・同じ列・同じ並べ方の KO2 との差の負の部分の和
const push = (g, R) => { const d = []; for (const [k, r] of Object.entries(runs[g])) { const b = baseRun(g, 'KO2', k); if (!b) continue; const rc = r.s7.read[R].c11, bc = b.s7.read[R].c11; d.push(Object.keys(AJ).reduce((t, a) => t + Math.min(0, (rc[a] || 0) - (bc[a] || 0)), 0)); } return d; };
const attrDiff = (g, R, a) => { const d = []; for (const [k, r] of Object.entries(runs[g])) { const b = baseRun(g, 'KO2', k); if (b) d.push((r.s7.read[R].c11[a] || 0) - (b.s7.read[R].c11[a] || 0)); } return d; };
// 暗記 (i)：seed 6 で上位30%の世界が多い2か所を覚え、seed 18〜54 で当たり（T の並べ方）
const memoM = (g, s) => { const a = runs[g][`${s}_6`]; if (!a || !a.perM) return null; const opOf = (n) => { const o = (a.mSites || []).find((x) => x.town === n); return o ? o.op : 0; };
  const two = Object.entries(a.perM).sort((x, y) => y[1] - x[1] || opOf(y[0]) - opOf(x[0])).slice(0, 2).map(([n]) => n); const h = [], hm = [];
  for (const so of SEEDS.slice(1)) { const b = runs[g][`${s}_${so}`]; if (!b || !b.perM) continue; h.push(two.reduce((t, n) => t + (b.perM[n] || 0), 0) / 24 * 100); hm.push(b.hitM); }
  return h.length ? { two, hit: h.reduce((t, x) => t + x, 0) / h.length, hm: med(hm) } : null; };
// 基準：属性 c（grp の字）の候補地から同じ測り方。同じ数なら ids の順（SUMMARY7 に候補地ごとの利益がないため。PLAN-after 13.B）
const GL = { m: 'M', w: '湾岸', o: '事務所', s: '商業', t: '商店街', j: '住宅地', h: '繁華街' };
const memoAttr = (g, s, c) => { const a = runs[g] && runs[g][`${s}_6`]; if (!a) return null; const L = a.ids.filter((id) => a.grp[id] === c); if (L.length < 2) return null;
  const two = L.map((id, i) => [id, a.cnt[id], i]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).slice(0, 2).map((x) => x[0]); const h = [], rnd = [];
  for (const so of SEEDS.slice(1)) { const b = runs[g][`${s}_${so}`]; if (!b) continue; h.push(two.reduce((t, id) => t + (b.cnt[id] || 0), 0) / 24 * 100); rnd.push(L.reduce((t, id) => t + (b.cnt[id] || 0), 0) / (12 * L.length) * 100); }
  return h.length ? { hit: h.reduce((t, x) => t + x, 0) / h.length, rnd: rnd.reduce((t, x) => t + x, 0) / rnd.length } : null; };
const baseMemo = (g, s) => { const bg = BASE[mapOf(g)].KO2; const v = ['w', 'o', 's', 't', 'j', 'h'].map((c) => memoAttr(bg, s, c)).filter(Boolean).map((x) => x.hit); return v.length ? { med: med(v), min: Math.min(...v), max: Math.max(...v) } : null; };
// 名
const names = (g, R) => { const c = {}; for (const r of Object.values(runs[g])) for (const n of r.s7.read[R].mNames) c[n] = (c[n] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
// 資料の有無と種類（候補ごと。PLAN 13.3 と依頼 C の結果）
const dataOf = (c) => {
  if (/^K0$|^KO2$/.test(c)) return '基準';
  if (/^mJ1$/.test(c)) return '向き：地図のメッシュ（M≈住宅地：day・food・夜の人）＋博士論文の回帰（飲食は工場の多さと向きなし）。値：住宅地の置き値をそのまま（強さの置き値なし）';
  if (/^mJ[ox]_/.test(c)) return 'mJ1 の部分（同じ）';
  if (/^m1r$/.test(c)) return '引き写し（ホットペッパー・論文の図）。前提（K1＝外の店で食べる人）は資料で確かめられない';
  if (/^m2r$/.test(c)) return '引き写し（ホットペッパー）。前提は確かめられず、SBI の調査では同じ形の比が 0.09〜1.9';
  if (/^m1m2r$/.test(c)) return 'm1r・m2r と同じ';
  if (/^P3/.test(c)) return '線：メッシュの夜の人（P3a 住宅地の中央・P3b M の中央）。値は mJ1';
  if (/^P4a/.test(c)) return 'λ：OSM のラーメン店（M 住工混在17の平均÷住宅地）';
  if (/^P4b/.test(c)) return 'λ：OSM のラーメン店（候補地ごと）';
  if (/^P6/.test(c)) return 'σ：資料なし';
  if (/m8|m9/.test(c)) return '強さ k：資料なし（向きだけ地図）';
  if (/mA_a08/.test(c)) return 'a 0.8＝住宅地の置き値（地図の向き。値は資料ではない）';
  if (/m4|floor/.test(c)) return '家賃：資料なし（mRent は取れなかった）';
  if (/m7/.test(c)) return 'e：資料なし（OSM の向き）';
  return '—';
};
const order = (g) => { const c = candOf(g); const i = ['K0', 'KO2', 'mJ1', 'm1r', 'm2r', 'm1m2r', 'P3a', 'P3b', 'P4a', 'P4b'].indexOf(c); return [i < 0 ? (/^P6/.test(c) ? 20 : /^mJ[ox]/.test(c) ? 30 : 10) : i, c, mapOf(g), formOf(g)]; };
const grps = Object.keys(runs).sort((a, b) => { const x = order(a), y = order(b); for (let i = 0; i < 4; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; } return 0; });
const out = []; const P = (x) => out.push(x);
P('# out7 の表（版0.7。台本 `out7/table7.js` が出力の行を並べる。線と当てはめは PLAN.md 13.1）');
P('');
const missing = jobs.filter((j) => !have.includes(j));
P(`- jobs7.txt：${jobs.length}行。SUMMARY7 のある出力：${have.length}。SUMMARY7 のない出力：${noS7.length}${noS7.length ? '（' + noS7.slice(0, 10).join('・') + '）' : ''}。中身のある .err：${errs.length}${errs.length ? '（' + errs.slice(0, 10).join('・') + '）' : ''}。**回していない本数：${missing.length}**${missing.length ? '（組：' + [...new Set(missing.map((j) => j.replace(/_s\d+_so\d+$/, '')))].slice(0, 30).join('・') + '）' : ''}。jobs にない出力：${notJob.length}`);
P(`- 読んだ組：${grps.length}。20列がそろわない組：${grps.filter((g) => Object.keys(runs[g]).length < 20).map((g) => `${g}(${Object.keys(runs[g]).length})`).join('・') || 'なし'}`);
P(`- 作った時刻：${new Date().toISOString()}`);
P('- 名：頭なし＝較正の形・元の地図／F_＝固定の形（P_ref を同じ列の KO2 に固定、M でない候補地は保存から）／T_＝駅を直した地図（決定㉖、out7/maps/tokyo23-stfix7.js）／V_＝版0.6 の組。');
P('- 並べ方：T＝通し（版0.6 と同じ）／A＝打ち手（M は値段3×営業時間3の9通り、ほかは営業時間3通りの、世界ごとの良いほう。決定㉕）／B＝A に M だけ束（1,180円・量1.3倍）の3通りを足す（P5）。H（時間だけ）は 8章。');
P('- 読み：上位＝⑪k・⑪m を上位30%で／黒字＝⑪k・⑪m を「12の世界の平均の利益＞0」で（H1m・H2m は上位30%のまま。決定㉑）。');
P('- 当てはめの記号：○＝通る（4つの段の比で (a)〜(c) を満たし ⑫a を壊さない）／△＋段の比＝その段の比だけ満たす（2＝2.14。「,」で区切る）／×＝どの段の比も満たさない。1つの升に ⑬ の3通り（書き手のまま／余白2／⑬\'）を「/」で並べる。');
P('');
// ---- 自分の確かめ：T の並べ方で、SUMMARY7 から数えた4本・⑬・⑪5 が SUMMARY5 の pass5・passB と同じか
{ let n = 0, d4 = 0, d13 = 0, d5 = 0; const ex = []; for (const g of grps) for (const [k, r] of Object.entries(runs[g])) { n++; const x = r.s7.read.T;
    const my = { '⑪k': x.kTop >= 3, '⑪m': x.mTop >= 2, H1m: x.mTop <= MHALF, H2m: h2(x.H2raw) };
    for (const c of ['⑪k', '⑪m', 'H1m', 'H2m']) if ((r.pass5[c] === true) !== my[c]) { d4++; if (ex.length < 8) ex.push(`${g} ${k} ${c}`); }
    if (r.passB['⑬'] !== p13(x)) d13++; if (r.passB['⑪5'] !== x.ok5) d5++; }
  P(`- 台本の確かめ（T の並べ方を SUMMARY5 と比べる）：${n}本で、4本の違い ${d4}${ex.length ? '（' + ex.join('・') + '）' : ''}・⑬ の違い ${d13}・⑪5 の違い ${d5}。H2m は SUMMARY5 では百分率を丸めてから見る（判定 J9）ので、違いはその丸めの列だけのはず。`); }
P('');
P('## 1. 頭に置く事実：基準（K0・KO2）');
P('');
P('| 組 | 地図 | 並べ方 | 工場25の上位30%（kTop）中央 | M の上位30% 中央・範囲 | M の黒字 中央・範囲 | 工場25の黒字 中央 | 湾岸の上位30% 中央 | K0 の ⑬ が○の列 |');
P('|---|---|---|---|---|---|---|---|---|');
for (const g of ['K0', 'KO2', 'T_K0', 'T_KO2']) { if (!runs[g]) continue; for (const R of ['T', 'A', 'B']) { const V = Object.values(runs[g]).map((r) => r.s7.read[R]);
  P(`| ${g} | ${mapOf(g) === 'orig' ? '元' : '直した'} | ${R} | ${fmt(med(V.map((x) => x.kTop)))} | ${rng(V.map((x) => x.mTop))} | ${rng(V.map((x) => x.mPos))} | ${fmt(med(V.map((x) => x.kPos)))} | ${fmt(med(V.map((x) => x.wTop)))} | ${/K0/.test(g) ? V.filter(p13).length + '/' + V.length : '—'} |`); } }
P('');
P('## 2. 候補の比べ（1行＝候補×形×地図。当てはめ＝⑬ 3通り「書き手のまま/余白2/⑬\'」）');
P('');
P('| 組 | 候補 | 形 | 地図 | 列 | T の4本の○（⑪k・⑪m・H1m・H2m） | T・上位 | T・黒字 | A・上位 | A・黒字 | B・上位 | B・黒字 | M の上位30% T／A／B（中央） | M の黒字 T（中央・範囲） | 押し出し T／A（中央） | 湾岸の上位30%（中央・KO2 との差） | P_ref の比（÷KO2） | 資料 |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const V = {};
for (const g of grps) { const G = Object.values(runs[g]); if (isBase(g) && /K0/.test(g)) continue; V[g] = {};
  for (const R of READS) for (const w of WINS) { V[g][`${R}${w}`] = MODES.map((m) => judge(g, m, R, w)); }
  const c = (f) => G.filter(f).length; const T = (r) => r.s7.read.T;
  const four = `${c((r) => T(r).kTop >= 3)}・${c((r) => T(r).mTop >= 2)}・${c((r) => T(r).mTop <= MHALF)}・${c((r) => h2(T(r).H2raw))}`;
  const cell = (R, w) => V[g][`${R}${w}`].map(sym).join('/');
  const wD = []; for (const [k, r] of Object.entries(runs[g])) { const b = baseRun(g, 'KO2', k); if (b) wD.push(r.s7.read.T.wTop - b.s7.read.T.wTop); }
  const pr = []; for (const [k, r] of Object.entries(runs[g])) { const b = baseRun(g, 'KO2', k); if (b) pr.push(r.Pref / b.Pref); }
  P(`| ${g} | ${candOf(g)} | ${formOf(g)} | ${mapOf(g) === 'orig' ? '元' : '直した'} | ${G.length} | ${four} | ${cell('T', 'top')} | ${cell('T', 'pos')} | ${cell('A', 'top')} | ${cell('A', 'pos')} | ${cell('B', 'top')} | ${cell('B', 'pos')} | ${READS.map((R) => fmt(med(G.map((r) => r.s7.read[R].mTop)))).join('／')} | ${rng(G.map((r) => r.s7.read.T.mPos))} | ${fmt(med(push(g, 'T')))}／${fmt(med(push(g, 'A')))} | ${fmt(med(G.map((r) => r.s7.read.T.wTop)))}（${fmt(med(wD))}） | ${fmt(med(pr))} | ${dataOf(candOf(g))} |`); }
P('');
// ---- 数え方で変わる結論・変わらない結論（決定⑳）
P('## 3. どの数え方でも同じか（決定⑳）：候補×形×地図ごとに、⑬ 3通り×読み2通り×並べ方3通り＝18の数え方のうち「通る」の数');
P('');
P('| 組 | 通る／18 | 18の全部で通る | 18の全部で通らない（△も○もなし） | T・上位で ⑬ 3通りの全部で通る | 黒字だけで通る数え方の数 | 2.14 だけで落ちる数え方の数 |');
P('|---|---|---|---|---|---|---|');
for (const g of Object.keys(V)) { const all = Object.entries(V[g]).flatMap(([k, a]) => a.map((j, i) => ({ k, m: MODES[i], j }))); const pass = all.filter((x) => x.j.v === '通る');
  const posOnly = MODES.flatMap((m, i) => READS.map((R) => V[g][`${R}pos`][i].v === '通る' && V[g][`${R}top`][i].v !== '通る')).filter(Boolean).length;
  P(`| ${g} | ${pass.length} | ${pass.length === 18 ? 'はい' : 'いいえ'} | ${all.every((x) => !x.j.sp.length) ? 'はい' : 'いいえ'} | ${V[g].Ttop.every((j) => j.v === '通る') ? 'はい' : 'いいえ'} | ${posOnly} | ${all.filter((x) => x.j.only214).length} |`); }
P('');
// ---- 12章（PLAN-after 13.C。出力を見たあとに足した数え。判定は変えない）：⑪5 を壊れから外すと「通る」の数がいくつ変わるか（6-9 ⑪5 の余白の材料）
const sec12 = []; { NO115 = true; for (const g of Object.keys(V)) { let n0 = 0, n1 = 0; for (const R of READS) for (const w of WINS) MODES.forEach((m, i) => { if (V[g][`${R}${w}`][i].v === '通る') n0++; if (judge(g, m, R, w).v === '通る') n1++; }); sec12.push(`| ${g} | ${n0} | ${n1} | ${n1 - n0} |`); } NO115 = false; }
P('## 4. 勝つ M の名（20列で上位30%に入った列の数。T と A）');
P('');
P('| 組 | T：名（列の数） | A：名（列の数） | T で入った名の数 |');
P('|---|---|---|---|');
for (const g of Object.keys(V)) { const t = names(g, 'T'), a = names(g, 'A'); P(`| ${g} | ${t.slice(0, 8).map(([n, k]) => `${n} ${k}`).join('・') || '—'} | ${a.slice(0, 8).map(([n, k]) => `${n} ${k}`).join('・') || '—'} | ${t.length} |`); }
P('');
P('## 5. 他の属性への影響（上位30%の数の、同じ地図・同じ列・T の KO2 との差。20列の中央（最小〜最大））と湾岸');
P('');
P(`| 組 | ${Object.values(AJ).join(' | ')} | 押し出し T | 押し出し A | 湾岸の上位30% の差 | 湾岸の利益の中央の差（万） | M の利益の中央（万） |`);
P(`|---|${Object.keys(AJ).map(() => '---|').join('')}---|---|---|---|---|`);
for (const g of Object.keys(V)) { const wm = [], mm = [], wd = []; for (const [k, r] of Object.entries(runs[g])) { const b = baseRun(g, 'KO2', k); mm.push(r.s7.read.T.mMed); if (b) { wd.push(r.s7.read.T.wTop - b.s7.read.T.wTop); wm.push(r.s7.read.T.wMed - b.s7.read.T.wMed); } }
  P(`| ${g} | ${Object.keys(AJ).map((a) => rng(attrDiff(g, 'T', a))).join(' | ')} | ${rng(push(g, 'T'))} | ${rng(push(g, 'A'))} | ${rng(wd)} | ${rng(wm)} | ${rng(mm)} |`); }
P('');
P('## 6. 暗記 (i) と基準（決定㉔）：seed 6 で覚えた2か所の、seed 18〜54 での当たり（T）。基準＝同じ地図の KO2 の M 以外の6属性の同じ測り方（中央・最小〜最大）');
P('');
P('| 組 | 段の比 | 覚えた2か所（M） | M の当たり | 基準（KO2 の他の属性）中央（最小〜最大） | M − 基準の中央 | M の無作為の当たり |');
P('|---|---|---|---|---|---|---|');
for (const g of Object.keys(V)) for (const s of SPANS) { const m = memoM(g, s); if (!m) continue; const b = baseMemo(g, s);
  P(`| ${g} | ${SPANL[s]} | ${m.two.join('・')} | ${Math.round(m.hit)}% | ${b ? `${Math.round(b.med)}%（${Math.round(b.min)}〜${Math.round(b.max)}）` : '—'} | ${b ? Math.round(m.hit - b.med) : '—'} | ${fmt(m.hm)}% |`); }
P('');
P('## 7. 地図全体の暗記（決定㉔・P6）：属性ごとの (i) の当たり（無作為の当たり）。KO2・T_KO2・mJ1・P6 の組');
P('');
P(`| 組 | 段の比 | ${Object.values(GL).join(' | ')} |`);
P(`|---|---|${Object.keys(GL).map(() => '---|').join('')}`);
for (const g of grps.filter((x) => /^(KO2|T_KO2|mJ1|T_mJ1|P6_.*)$/.test(x))) for (const s of SPANS) { const r = Object.keys(GL).map((c) => memoAttr(g, s, c)); if (!r.some(Boolean)) continue; P(`| ${g} | ${SPANL[s]} | ${r.map((x) => (x ? `${Math.round(x.hit)}%（${Math.round(x.rnd)}%）` : '—')).join(' | ')} |`); }
P('');
P('## 8. 打ち手の数え方の中身（M の上位30% の中央：T 通し／H 時間だけ／A 打ち手／Afix 決めた1つ／B 束）と P3 の内訳');
P('');
P('| 組 | T | H | A | Afix | B | P3：住工混在の町の上位30%／その数（A）| P3：残りの上位30%／その数（A） |');
P('|---|---|---|---|---|---|---|---|');
for (const g of Object.keys(V)) { const G = Object.values(runs[g]); const p3 = G.map((r) => r.s7.read.A.p3).filter(Boolean);
  P(`| ${g} | ${['T', 'H', 'A'].map((R) => rng(G.map((r) => r.s7.read[R].mTop))).join(' | ')} | ${rng(G.map((r) => r.s7.afix.mTop))} | ${rng(G.map((r) => r.s7.read.B.mTop))} | ${p3.length ? `${rng(p3.map((x) => x.top))}／${p3[0].n}` : '—'} | ${p3.length ? `${rng(p3.map((x) => x.restTop))}／${p3[0].restN}` : '—'} |`); }
P('');
// ---- 設計書の候補の比べの表（1行＝1候補。4つの形×地図に、T・A の上位・黒字の4つ（各 ⑬ 3通り）。B は別の列）。並べ替えだけで、判定は 2章と同じ
P('## 11. 設計書用：1候補1行（升＝⑬ 3通り「書き手のまま/余白2/⑬\'」。○通る・△段の比しだい・×通らない）');
P('');
P('| 候補 | 元・較正：T上位｜T黒字｜A上位｜A黒字 | 元・固定：同じ | 直した・較正：同じ | 直した・固定：同じ | B（束）上位：4形 | 暗記 M−基準（元・較正、4つの段の比） | 押し出し T（元・較正） | いちばん減る属性（元・較正、T） | 資料 |');
P('|---|---|---|---|---|---|---|---|---|---|');
{ const cands = [...new Set(Object.keys(V).map(candOf))];
  const gname = (c, map, form) => { const pre = (form === '固定' ? 'F_' : '') + (map === 'stfix' ? 'T_' : ''); const v = /^(A|B|C\d?|C4d|X)_/.test(c) && !/^(KO2|K0)$/.test(c) ? 'V_' : ''; return pre + v + c; };
  for (const c of cands) { const cell = (map, form) => { const g = gname(c, map, form); if (!V[g]) return '—'; return ['Ttop', 'Tpos', 'Atop', 'Apos'].map((k) => V[g][k].map(sym).join('/')).join('｜'); };
    const g0 = gname(c, 'orig', '較正'); const mm = V[g0] ? SPANS.map((s) => { const m = memoM(g0, s), b = baseMemo(g0, s); return m && b ? Math.round(m.hit - b.med) : '—'; }).join('・') : '—';
    const worst = V[g0] ? Object.keys(AJ).map((a) => [a, med(attrDiff(g0, 'T', a))]).sort((x, y) => x[1] - y[1])[0] : null;
    const bb = [['orig', '較正'], ['orig', '固定'], ['stfix', '較正'], ['stfix', '固定']].map(([m, f]) => { const g = gname(c, m, f); return V[g] ? V[g].Btop.map(sym).join('/') : '—'; }).join('｜');
    P(`| ${c} | ${cell('orig', '較正')} | ${cell('orig', '固定')} | ${cell('stfix', '較正')} | ${cell('stfix', '固定')} | ${bb} | ${mm} | ${V[g0] ? fmt(med(push(g0, 'T'))) : '—'} | ${worst ? `${AJ[worst[0]]} ${fmt(worst[1])}` : '—'} | ${dataOf(c)} |`); } }
P('');
// ---- 版0.6 の組の数え直し（PLAN 13.4：2.14 だけで落ちる12組を自分で数え直す。table6.js と同じ判定・同じ基準 out4）
P('## 9. 版0.6 の出力からの数え直し：「2.14 だけで落ちる」組（table6.js の判定の写し。T・上位。out6・out5・検査役 v05 の出力、基準 out4 の P_K0）');
P('');
{ const c13 = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith('⑬ 1つの世界の上位50')); if (!l) return null; const m = l.match(/ライバル1軒以上 ([\d/]+)/); return m ? m[1].split('/').map(Number) : null; };
  const c13p = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith("⑬'（直しの案）")); if (!l) return null; const m = l.match(/寄り方 ([\d.]+)/); return m ? +m[1] : null; };
  const B6 = {}; for (const s of SPANS) for (const so of SEEDS) { const t = rd(path.join(D4, `P_K0_${s}_so${so}.txt`)); const s3 = tag(t, 'SUMMARY3'); if (s3) B6[`${s}_${so}`] = { passB: s3.passB, c13: c13(t), lift: c13p(t) }; }
  const R6 = {}; const ld = (dir, re) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir)) { const m = f.match(/^(.+)_(s\d+)_so(\d+)\.txt$/); if (!m || !re.test(m[1])) continue; const t = rd(path.join(dir, f)); const s5 = tag(t, 'SUMMARY5'); if (!s5) continue; (R6[m[1]] = R6[m[1]] || {})[`${m[2]}_${m[3]}`] = { pass5: s5.pass5, passB: s5.passB, c13: c13(t), lift: c13p(t) }; } };
  ld(D5, /^[AB]_/); ld(DX, /^X_/); ld(D6, /^(?!S_KO2$|C5_|F_|.*play)/);
  const br6 = (g, k, mode) => { const b = B6[k], r = R6[g][k]; if (!b || !r) return null; return CHK.filter((c) => { if (!(b.passB[c] && !r.passB[c])) return false; if (c !== '⑬') return true; if (mode === 'as') return true; if (mode === 'tol2') return Math.min(...r.c13) < Math.min(...b.c13) - 1; return false; }).concat(mode === 'p13' && lok(b.lift) && !lok(r.lift) ? ["⑬'"] : []); };
  const k4 = ['⑪k', '⑪m', 'H1m', 'H2m']; const o4 = (r) => r && k4.every((k) => r.pass5[k] === true);
  const j6 = (g, mode) => { const sp = []; for (const s of SPANS) { const a = br6(g, `${s}_6`, mode); const nOk = SEEDS.filter((so) => o4(R6[g][`${s}_${so}`])).length; const nBr = SEEDS.filter((so) => { const b = br6(g, `${s}_${so}`, mode); return b && b.length; }).length; if (o4(R6[g][`${s}_6`]) && a && !a.length && nOk >= 3 && nBr <= 2) sp.push(SPANL[s]); } return sp; };
  const L = { as: [], tol2: [], p13: [] }; const all3 = [];
  for (const g of Object.keys(R6).sort()) { if (Object.keys(R6[g]).length < 20) continue; const sps = MODES.map((m) => j6(g, m)); MODES.forEach((m, i) => { if (sps[i].length === 3 && !sps[i].includes('2.14')) L[m].push(g); }); if (sps.every((x) => x.length === 4)) all3.push(g); }
  const W21 = ['A_m4_hi', 'B_m4m7_mid', 'B_m7m8_mid', 'C1_m8_k06875', 'C2_m8c_k075', 'C3_m4r05_m7e1', 'C3_m4r07_m7e0', 'C3_m4r07_m7e1', 'C3_m4r09_m7e0', 'C3_m7e1_m8k05', 'C3_m7e1_m8k075', 'C4d_mA_a08'];
  for (const m of MODES) P(`- ${ML[m]}で「2.14 だけで落ちる」（4.5・6.5・7.9 は満たし 2.14 だけ満たさない）：${L[m].length}組：${L[m].join('・') || 'なし'}`);
  const uni = [...new Set([...L.as, ...L.tol2, ...L.p13])].sort();
  P(`- 3通りのどれかで「2.14 だけで落ちる」組（和）：${uni.length}組。検査役の W21 の12組との違い：W21 にだけある ${W21.filter((x) => !uni.includes(x)).join('・') || 'なし'}／自分の数えにだけある ${uni.filter((x) => !W21.includes(x)).join('・') || 'なし'}`);
  P(`- 3通りのどれでも4つの段の比を満たす組（版0.6 の13組の確かめ。⑫a は見ていない）：${all3.length}組：${all3.join('・')}`); }
P('');
// ---- 検査役の出力との突き合わせ（PLAN 13.4・repro7.txt の3）
P('## 10. 検査役の出力（../stationmap-kojo-v06-reasoning/out）との突き合わせ：同じ置き値の組を、SUMMARY6・SUMMARY7 の行を除いてバイトで比べる');
P('');
{ const pairs = [['mJ1', 'R_mJ1'], ['F_mJ1', 'F_R_mJ1'], ['m1r', 'R_m1r'], ['F_m1r', 'F_R_m1r'], ['m2r', 'R_m2r'], ['F_m2r', 'F_R_m2r'], ['m1m2r', 'R_m1m2r'], ['F_m1m2r', 'F_R_m1m2r']];
  P('| 自分の組 | 検査役の組 | 比べた列 | 同じ | 違う列 |'); P('|---|---|---|---|---|');
  for (const [a, b] of pairs) { let n = 0, same = 0; const diff = []; for (const s of SPANS) for (const so of SEEDS) { const x = rd(path.join(D7, `${a}_${s}_so${so}.txt`)), y = rd(path.join(DXR, `${b}_${s}_so${so}.txt`)); if (!x || !y) continue; n++; const cut = (t) => t.split('\n').filter((l) => !/^SUMMARY[67] /.test(l) && !/^地図全体の較正/.test(l)).join('\n'); if (cut(x) === cut(y)) same++; else diff.push(`${s}_${so}`); }
    P(`| ${a} | ${b} | ${n} | ${same} | ${diff.slice(0, 6).join('・') || '—'} |`); } }
P('');
P('## 12. ⑪5 の余白の材料（PLAN-after 13.C。出力を見たあとに足した数え。判定は 2・3章のまま）：18の数え方のうち「通る」の数を、⑪5 を壊れの検査から外して数え直す');
P(''); P('| 組 | 通る／18（2章の判定） | ⑪5 を外すと | 差 |'); P('|---|---|---|---|'); for (const l of sec12) P(l); P('');
process.stdout.write(out.join('\n') + '\n');
