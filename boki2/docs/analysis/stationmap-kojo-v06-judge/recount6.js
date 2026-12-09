// 判定役（版0.6 の事実の判定）の数え直し。書き手の台本（table6.js・pass6.js・memo6.js・split6.js）は呼ばない・読み込まない。
// 線と当てはめは PLAN.md 12.1（11.5 の (a)〜(d)、7.3 の ⑫a）を読んで自分で式にした。
// 4本（⑪k・⑪m・H1m・H2m）は SUMMARY5 の pass5 を使わず、kTop・mTop・mN・H2m の数から自分で数え、pass5 と食い違う列を数える。
// 使い方：node recount6.js > recount6.md
const fs = require('fs');
const path = require('path');
const DR = path.join(__dirname, '..', 'stationmap-kojo-draft');
const D6 = path.join(DR, 'out6'), D5 = path.join(DR, 'out5'), D4 = path.join(DR, 'out4');
const DX = path.join(__dirname, '..', 'stationmap-kojo-v05-reasoning', 'out');
const SP = ['s214', 's45', 's65', 's79']; const SPL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SO = [6, 18, 30, 42, 54];
const BRK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'];
const NONK = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const out = []; const P = (s) => out.push(s);

function parse(file) {
  if (!fs.existsSync(file)) return null;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const J = (t) => { const l = lines.find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
  const r = { s1: J('SUMMARY'), s3: J('SUMMARY3'), s5: J('SUMMARY5'), s6: J('SUMMARY6') };
  const l13 = lines.find((x) => x.startsWith('⑬ 1つの世界の上位50'));
  r.c13 = l13 ? l13.split('ライバル1軒以上 ')[1].split('（')[0].split('/').map(Number) : null;
  const l13p = lines.find((x) => x.startsWith("⑬'（直しの案）"));
  r.lift = l13p ? Number(l13p.match(/寄り方 ([0-9.]+)/)[1]) : null;
  r.passB = (r.s5 && r.s5.passB) || (r.s3 && r.s3.passB);
  const c11 = (r.s5 && r.s5.c11) || (r.s1 && r.s1.c11) || {};
  r.c11 = {}; for (const k of Object.keys(c11)) r.c11[k] = Number(String(c11[k]).split('/')[0]);
  r.wTop = r.s5 ? r.s5.wTop : r.s3 ? r.s3.wTop : null;
  r.mTop = r.s5 ? r.s5.mTop : r.s3 ? r.s3.rTop : null;
  return r;
}
// 自分で数える4本
function my4(r) {
  const s = r.s5; const h = s.H2m || {};
  const okH = typeof h.F === 'number' && typeof h.W === 'number' && h.F < 85 && h.W < 85;
  return { '⑪k': s.kTop >= 3, '⑪m': s.mTop >= 2, H1m: s.mTop <= Math.floor(s.mN / 2), H2m: okH };
}
// 読み込み
const runs = {}; const srcOf = {};
function loadDir(dir, keep, label) {
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(.+)_(s214|s45|s65|s79)_so(\d+)\.txt$/); if (!m || !keep(m[1])) continue;
    const r = parse(path.join(dir, f)); if (!r || !r.s5) continue;
    (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = r; srcOf[m[1]] = label;
  }
}
loadDir(D5, (g) => /^[AB]_/.test(g), 'out5');
loadDir(DX, (g) => /^X_/.test(g), 'X');
loadDir(D6, (g) => !['S_KO2', 'C5_K0', 'C5_KO2'].includes(g), 'out6');
const base = { K0o: {}, KO2o: {}, SKO2: {}, K0s: {}, KO2s: {} };
for (const s of SP) for (const so of SO) {
  const k = `${s}_${so}`;
  base.K0o[k] = parse(path.join(D4, `P_K0_${s}_so${so}.txt`));
  base.KO2o[k] = parse(path.join(D4, `P_KO2_${s}_so${so}.txt`));
  base.SKO2[k] = parse(path.join(D6, `S_KO2_${s}_so${so}.txt`));
  base.K0s[k] = parse(path.join(D6, `C5_K0_${s}_so${so}.txt`));
  base.KO2s[k] = parse(path.join(D6, `C5_KO2_${s}_so${so}.txt`));
}
const isFix = (g) => g.startsWith('F_');
const mapOf = (g) => (/^(F_)?C5_/.test(g) ? 'stfix' : /Mrec/.test(g) ? 'Mrec' : 'orig');
const K0of = (g, k) => (mapOf(g) === 'stfix' ? base.K0s[k] : base.K0o[k]);
const KO2of = (g, k) => (mapOf(g) === 'stfix' ? base.KO2s[k] : isFix(g) ? base.SKO2[k] : base.KO2o[k]);

// 1. 本数
const jobs = ['jobs6.txt', 'jobs6b.txt'].flatMap((f) => fs.readFileSync(path.join(D6, f), 'utf8').split('\n').filter(Boolean).map((l) => l.split(' ')[0]));
const withS6 = jobs.filter((n) => { const p = path.join(D6, n + '.txt'); return fs.existsSync(p) && /^SUMMARY6 /m.test(fs.readFileSync(p, 'utf8')); });
const errs = fs.readdirSync(D6).filter((f) => f.endsWith('.err'));
P('# 判定役の数え直し（版0.6。台本 `recount6.js`。書き手の table6.js・pass6.js・memo6.js・split6.js は使っていない）');
P('');
P(`- jobs6.txt＋jobs6b.txt の行：${jobs.length}（重複を除くと ${new Set(jobs).size}）。SUMMARY6 つきの出力がある：${withS6.length}。ない：${jobs.length - withS6.length}。out6 の .err：${errs.length}`);
const grps = Object.keys(runs).sort();
const by = (lab) => grps.filter((g) => srcOf[g] === lab).length;
P(`- 読んだ組：${grps.length}（out5 ${by('out5')}・検査役 ${by('X')}・out6 ${by('out6')}）。20列でない組：${grps.filter((g) => Object.keys(runs[g]).length !== 20).join('・') || 'なし'}`);
P(`- 地図が「元」でない検査役の組（M の9か所の駅を戻した地図 Mrec）：${grps.filter((g) => mapOf(g) === 'Mrec').join('・')}`);
// 4本の食い違い
let mis = 0, tot = 0; const misL = [];
for (const g of grps) for (const [k, r] of Object.entries(runs[g])) { const a = my4(r); for (const key of Object.keys(a)) { tot++; if (a[key] !== (r.s5.pass5[key] === true)) { mis++; misL.push(`${g} ${k} ${key} 自分=${a[key]} pass5=${r.s5.pass5[key]}`); } } }
P(`- 4本を自分で数えた値と SUMMARY5 の pass5 の食い違い：${mis}/${tot}${misL.length ? '：' + misL.slice(0, 10).join('；') : ''}`);
// ⑬ の passB と c13 の最小≧25 の食い違い
let m13 = 0, t13 = 0; for (const g of grps) for (const r of Object.values(runs[g])) { t13++; if ((Math.min(...r.c13) >= 25) !== r.passB['⑬']) m13++; }
for (const b of Object.values(base)) for (const r of Object.values(b)) { if (!r) continue; t13++; if ((Math.min(...r.c13) >= 25) !== r.passB['⑬']) m13++; }
P(`- ⑬ の○×と「12の世界の最小≧25」の食い違い：${m13}/${t13}`);
P('');

// 2. K0 の ⑬ の最小
P('## K0 の ⑬ の最小（12の世界）');
P('| 地図 | 段の比 | 5 seed の最小 | ○ |'); P('|---|---|---|---|');
for (const [nm, b] of [['元', base.K0o], ['直した', base.K0s]]) for (const s of SP) { const v = SO.map((so) => b[`${s}_${so}`]); P(`| ${nm} | ${SPL[s]} | ${v.map((r) => Math.min(...r.c13)).join('・')} | ${v.filter((r) => r.passB['⑬']).length}/5 |`); }
P('');

// 3. 当てはめ
const okLift = (x) => x != null && x >= 0.5 && x <= 1.5;
function breaks(g, k, mode) {
  const r = runs[g][k]; const b = K0of(g, k); const L = [];
  for (const c of BRK) {
    if (!(b.passB[c] === true && r.passB[c] === false)) continue;
    if (c === '⑬') { if (mode === 'as') L.push(c); else if (mode === 'tol2' && Math.min(...r.c13) <= Math.min(...b.c13) - 2) L.push(c); continue; }
    L.push(c);
  }
  if (mode === 'p13' && okLift(b.lift) && !okLift(r.lift)) L.push("⑬'");
  return L;
}
const all4 = (r) => { const a = my4(r); return a['⑪k'] && a['⑪m'] && a.H1m && a.H2m; };
function verdict(g, mode) {
  const ok = [];
  for (const s of SP) {
    const k6 = `${s}_6`; const b6 = breaks(g, k6, mode).length === 0;
    const nOk = SO.filter((so) => all4(runs[g][`${s}_${so}`])).length;
    const nBr = SO.filter((so) => breaks(g, `${s}_${so}`, mode).length > 0).length;
    if (all4(runs[g][k6]) && b6 && nOk >= 3 && nBr <= 2) ok.push(s);
  }
  // ⑫a（7.3）
  const S = SO.filter((so) => K0of(g, `s79_${so}`).passB['⑫a'] === true);
  let c12 = 'na';
  if (S.length >= 3) { const x = S.filter((so) => runs[g][`s79_${so}`].passB['⑫a'] === false).length; c12 = x > S.length / 2 ? 'break' : 'ok'; }
  if (ok.length === 4 && c12 !== 'break') return { v: '通る', ok };
  return { v: ok.length ? `しだい(${ok.map((s) => SPL[s]).join('・')})` : '通らない', ok };
}
const V = {}; for (const g of grps) V[g] = { as: verdict(g, 'as').v, tol2: verdict(g, 'tol2').v, p13: verdict(g, 'p13').v };
P('## 通る組の数（⑬ の3通り）');
P('| 形 | 地図 | 組 | 書き手のまま | 余白2 | ⑬\' | 3つとも |'); P('|---|---|---|---|---|---|---|');
for (const fx of [false, true]) for (const mp of ['orig+Mrec', 'orig', 'stfix']) {
  const G = grps.filter((g) => isFix(g) === fx && (mp === 'orig+Mrec' ? mapOf(g) !== 'stfix' : mapOf(g) === mp));
  const c = (m) => G.filter((g) => V[g][m] === '通る').length; const c3 = G.filter((g) => ['as', 'tol2', 'p13'].every((m) => V[g][m] === '通る')).length;
  P(`| ${fx ? '固定' : '較正'} | ${mp} | ${G.length} | ${c('as')} | ${c('tol2')} | ${c('p13')} | ${c3} |`);
}
P('');
P('### 較正・元の地図で3通りとも通る組'); P(grps.filter((g) => !isFix(g) && mapOf(g) !== 'stfix' && ['as', 'tol2', 'p13'].every((m) => V[g][m] === '通る')).join('・'));
P('');
P('### どれか1つの数え方で通る行（pass6 の行に当たる）');
const passRows = grps.filter((g) => Object.values(V[g]).includes('通る'));
P(`行の数：${passRows.length}`);
P('');

// 4. 組ごとの表（全部）
const cnt = (g, key) => Object.values(runs[g]).filter((r) => my4(r)[key]).length;
const med = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const pushOf = (g) => Object.entries(runs[g]).map(([k, r]) => { const kb = KO2of(g, k); if (!kb) return null; return NONK.reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (kb.c11[a] || 0)), 0); }).filter((x) => x != null);
// 暗記 (i)
function memo1(g, s) {
  const a = runs[g][`${s}_6`]; if (!a || !a.s5.perM) return null; const op = {}; for (const x of a.s5.mSites || []) op[x.town] = x.op;
  const two = Object.keys(a.s5.perM).sort((x, y) => a.s5.perM[y] - a.s5.perM[x] || (op[y] || 0) - (op[x] || 0)).slice(0, 2);
  const h = [], hm = [];
  for (const so of SO.slice(1)) { const b = runs[g][`${s}_${so}`]; h.push((two.reduce((t, n) => t + (b.s5.perM[n] || 0), 0) / 24) * 100); hm.push(b.s5.hitM); }
  return { two, hit: Math.round(h.reduce((t, x) => t + x, 0) / h.length), hm: med(hm) };
}
P('## 組ごと（全部）');
P('| 組 | 形 | 地図 | ⑪k | ⑪m | H1m | H2m | 書き手のまま | 余白2 | ⑬\' | M の上位30% 中央・最小〜最大 | 押し出し 中央・最小〜最大 | 湾岸 中央・最小〜最大 | 湾岸が KO2 と同じ列 | 暗記(i) 2.14・4.5・6.5・7.9 | hitM 中央 |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const rg = (a) => (a.length ? `${med(a)}・${Math.min(...a)}〜${Math.max(...a)}` : '—');
const MEMO = {};
for (const g of grps) {
  const m = SP.map((s) => memo1(g, s)); MEMO[g] = m;
  const w = Object.values(runs[g]).map((r) => r.wTop);
  const same = Object.entries(runs[g]).filter(([k, r]) => { const kb = mapOf(g) === 'stfix' ? base.KO2s[k] : base.KO2o[k]; return kb && kb.wTop === r.wTop; }).length;
  P(`| ${g} | ${isFix(g) ? '固定' : '較正'} | ${mapOf(g)} | ${cnt(g, '⑪k')} | ${cnt(g, '⑪m')} | ${cnt(g, 'H1m')} | ${cnt(g, 'H2m')} | ${V[g].as} | ${V[g].tol2} | ${V[g].p13} | ${rg(Object.values(runs[g]).map((r) => r.mTop))} | ${rg(pushOf(g))} | ${rg(w)} | ${same}/20 | ${m.map((x) => (x ? x.hit + '%' : '—')).join('・')} | ${m.map((x) => (x ? x.hm + '%' : '—')).join('・')} |`);
}
P('');
// 5. 通る行の暗記 (i)
const hits = [], hms = [];
for (const g of passRows) for (const x of MEMO[g]) if (x) { hits.push(x.hit); hms.push(x.hm); }
P(`## 通る行（${passRows.length}）の暗記 (i)：当たり ${Math.min(...hits)}〜${Math.max(...hits)}%、無作為 hitM 中央 ${Math.min(...hms)}〜${Math.max(...hms)}%`);
let both = 0, rows = 0; const pairCnt = {};
for (const g of grps) for (const x of MEMO[g]) if (x) { rows++; const key = [...x.two].sort().join('・'); pairCnt[key] = (pairCnt[key] || 0) + 1; if (x.two.includes('町屋1丁目') && x.two.includes('南千住7丁目')) both++; }
P(`- 全部の組×段の比の行 ${rows} のうち、覚えた2か所が町屋1丁目と南千住7丁目の行：${both}`);
P(`- 覚えた2か所の組の上位：${Object.entries(pairCnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${k} ${n}`).join('／')}`);
P('');
// 6. 基準の数
const kw = Object.values(base.KO2o).map((r) => r.wTop); const kws = Object.values(base.KO2s).map((r) => r.wTop);
P('## 基準（KO2）');
P(`- 元の地図の KO2 の湾岸の上位30%：${rg(kw)}。2.14 の5 seed：${SO.map((so) => base.KO2o[`s214_${so}`].wTop).join('・')}`);
P(`- 直した地図の KO2 の湾岸：${rg(kws)}`);
P(`- 元の地図の KO2 の M の上位30%（20列）：${Object.values(base.KO2o).map((r) => r.mTop).join(',')}`);
P(`- S_KO2 の M（SUMMARY5）：${Object.values(base.SKO2).map((r) => r.mTop).join(',')}`);
P(`- 直した地図の KO2 の M：${Object.values(base.KO2s).map((r) => r.mTop).join(',')}`);
P(`- ⑪k（工場25の上位30%）：元の KO2 ${rg(Object.values(base.KO2o).map((r) => r.s3.kTop))}、直した KO2 ${rg(Object.values(base.KO2s).map((r) => r.s5.kTop))}`);
P('');
// 7. 較正の動きの分（J1）
const ratio = [], pM = [], pW = [], pP = [], mechP = [], mechW = [], mechM = [];
const grpMed = { pr: [], pC: [], wC: [], mC: [], pF: [], wF: [], mF: [] };
for (const fg of grps.filter(isFix)) {
  const cg = fg.slice(2); if (!runs[cg]) continue; const v = { pr: [], pC: [], wC: [], mC: [], pF: [], wF: [], mF: [] };
  for (const k of Object.keys(runs[fg])) {
    const f = runs[fg][k], c = runs[cg][k]; const b = mapOf(fg) === 'stfix' ? base.KO2s[k] : base.SKO2[k];
    const pu = (r) => NONK.reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (b.c11[a] || 0)), 0);
    v.pr.push(c.s5.Pref / b.s5.Pref); v.pC.push(pu(c) - pu(f)); v.wC.push(c.wTop - f.wTop); v.mC.push(c.mTop - f.mTop);
    v.pF.push(pu(f)); v.wF.push(f.wTop - b.wTop); v.mF.push(f.mTop - b.mTop);
    ratio.push(c.s5.Pref / b.s5.Pref); pP.push(pu(c) - pu(f)); pW.push(c.wTop - f.wTop); pM.push(c.mTop - f.mTop);
  }
  for (const key of Object.keys(v)) grpMed[key].push(med(v[key]));
}
const f2 = (x) => Math.round(x * 1000) / 1000;
P(`## 較正の動きの分（固定と較正の対 ${grpMed.pr.length} 組）`);
P(`- P_ref 比：組の中央の幅 ${f2(Math.min(...grpMed.pr))}〜${f2(Math.max(...grpMed.pr))}、列の幅 ${f2(Math.min(...ratio))}〜${f2(Math.max(...ratio))}`);
P(`- 押し出しの較正の分：組の中央の幅 ${Math.min(...grpMed.pC)}〜${Math.max(...grpMed.pC)}、列の幅 ${Math.min(...pP)}〜${Math.max(...pP)}`);
P(`- 湾岸の較正の分：組の中央の幅 ${Math.min(...grpMed.wC)}〜${Math.max(...grpMed.wC)}、列の幅 ${Math.min(...pW)}〜${Math.max(...pW)}`);
P(`- M の較正の分：組の中央の幅 ${Math.min(...grpMed.mC)}〜${Math.max(...grpMed.mC)}、列の幅 ${Math.min(...pM)}〜${Math.max(...pM)}`);
P(`- 仕組みの分（固定−KO2）：押し出し 組の中央 ${Math.min(...grpMed.pF)}〜${Math.max(...grpMed.pF)}、湾岸 ${Math.min(...grpMed.wF)}〜${Math.max(...grpMed.wF)}、M ${Math.min(...grpMed.mF)}〜${Math.max(...grpMed.mF)}`);
P('');
process.stdout.write(out.join('\n') + '\n');
module.exports = { runs, V, MEMO, base, grps, my4, breaks, verdict, mapOf, isFix };
