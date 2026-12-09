// 論証の検査役（版0.6 の検査、12/9）。draft/out6/table6.js の判定（PLAN.md 12.1）を写し、出力の行から直接数え直して、
// 線の作り（⑬ の3通り・(a) の seed 6・2.14）と、組の「通る」「通らない」の理由・格子の形・検査役の追加の組（./out/）を並べる。
// draft の台本・出力は読むだけ。使い方：node chk6.js > chk6.md
const fs = require('fs');
const path = require('path');
const DM = __dirname, DR = path.join(DM, '..', 'stationmap-kojo-draft');
const D6 = path.join(DR, 'out6'), D5 = path.join(DR, 'out5'), D4 = path.join(DR, 'out4'), DX = path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out'), DO = path.join(DM, 'out');
const SPANS = ['s214', 's45', 's65', 's79']; const SPANL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SEEDS = [6, 18, 30, 42, 54];
const CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'];
const ATTR = ['kojo', 'shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const KEYS4 = ['⑪k', '⑪m', 'H1m', 'H2m'];
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const tag = (txt, t) => { if (!txt) return null; const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const c13 = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith('⑬ 1つの世界の上位50')); if (!l) return null; const m = l.match(/ライバル1軒以上 ([\d/]+)/); return m ? m[1].split('/').map(Number) : null; };
const c13p = (txt) => { const l = txt && txt.split('\n').find((x) => x.startsWith("⑬'（直しの案）")); if (!l) return null; const m = l.match(/寄り方 ([\d.]+)/); return m ? +m[1] : null; };
const med = (a) => { const b = a.filter((v) => v != null && !Number.isNaN(v)).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const num = (c) => Object.fromEntries(Object.entries(c || {}).map(([k, v]) => [k, +String(v).split('/')[0]]));
const rec = (t) => { const s5 = tag(t, 'SUMMARY5'); if (!s5) return null; const s1 = tag(t, 'SUMMARY') || {};
  return { s5, pass5: s5.pass5, passB: s5.passB, c11: num(s5.c11 || s1.c11), mTop: s5.mTop, perM: s5.perM, mSites: s5.mSites, hitM: s5.hitM, H2m: s5.H2m, c13: c13(t), lift: c13p(t) }; };
const base = {};
for (const s of SPANS) for (const so of SEEDS) {
  for (const g of ['K0', 'KO2']) { const t = rd(path.join(D4, `P_${g}_${s}_so${so}.txt`)); const s3 = tag(t, 'SUMMARY3'); const s1 = tag(t, 'SUMMARY') || {};
    if (s3) base[`orig|${g}_${s}_${so}`] = { passB: s3.passB, c11: num(s1.c11), c13: c13(t), lift: c13p(t) }; }
  const sk = rec(rd(path.join(D6, `S_KO2_${s}_so${so}.txt`))); if (sk) base[`orig|SKO2_${s}_${so}`] = sk;
  for (const g of ['K0', 'KO2']) { const r = rec(rd(path.join(D6, `C5_${g}_${s}_so${so}.txt`))); if (r) base[`stfix|${g}_${s}_${so}`] = r; } }
const baseOf = (map, g, s, so) => base[`${map}|${g}_${s}_${so}`];
const runs = {}; const src = {};
const load = (dir, re, label) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir)) { const m = f.match(/^(.+)_(s\d+)_so(\d+)\.txt$/); if (!m || !re.test(m[1])) continue; const r = rec(rd(path.join(dir, f))); if (!r) continue; (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = r; src[m[1]] = label; } };
load(D5, /^[AB]_/, 'out5'); load(DX, /^X_/, '検査役v05'); load(D6, /^(?!S_KO2$|C5_K0$|C5_KO2$)/, 'out6'); load(DO, /^(F_)?R_/, '検査役v06');
const mapOf = (g) => (/^(F_)?C5_/.test(g) ? 'stfix' : 'orig');
const formOf = (g) => (/^F_/.test(g) ? '固定' : '較正');
const full = (g) => Object.keys(runs[g]).length === 20;
const grps = Object.keys(runs).filter(full).sort();
// 判定（table6.js の broke・judge の写し。opt で線の作りを変えた感度を見る）
const lok = (v) => v != null && v >= 0.5 && v <= 1.5;
const broke = (g, s, so, mode) => { const b = baseOf(mapOf(g), 'K0', s, so); const r = runs[g][`${s}_${so}`]; if (!b || !r) return null;
  return CHK.filter((c) => { if (!(b.passB[c] && !r.passB[c])) return false; if (c !== '⑬') return true; if (mode === 'as') return true; if (mode === 'tol2') return Math.min(...r.c13) < Math.min(...b.c13) - 1; return false; })
    .concat(mode === 'p13' && lok(b.lift) && !lok(r.lift) ? ["⑬'"] : []); };
const h2ok = (r, thr) => { const h = r.H2m; if (!h || h.F == null) return r.pass5.H2m === true; return Math.max(h.F, h.W || 0) < thr; };
const ok4 = (r, opt = {}) => r && KEYS4.every((k) => (k === '⑪m' && opt.m11pos ? (r.s5.mPos || 0) >= opt.m11pos : k === 'H2m' && opt.h2 ? (opt.h2 > 100 ? true : h2ok(r, opt.h2)) : r.pass5[k] === true));
const judge = (g, mode, opt = {}) => { const R = runs[g]; const sp = []; const why = {};
  const spans = opt.no214 ? SPANS.filter((s) => s !== 's214') : SPANS;
  for (const s of spans) { const aBr = broke(g, s, 6, mode); const nOk = SEEDS.filter((so) => ok4(R[`${s}_${so}`], opt)).length;
    const brs = SEEDS.map((so) => broke(g, s, so, mode) || []); const nBr = brs.filter((b) => b.length).length;
    const pa = opt.noA ? true : (ok4(R[`${s}_6`], opt) && aBr && !aBr.length), pb = nOk >= 3, pc = nBr <= 2 && (opt.noA ? true : (aBr && !aBr.length));
    if (pa && pb && pc) sp.push(SPANL[s]);
    else { const w = []; if (!pa) { const r6 = R[`${s}_6`]; const k4 = KEYS4.filter((k) => !(r6 && r6.pass5[k] === true)); if (k4.length) w.push(`(a)seed6:${k4.join('')}×`); if (aBr && aBr.length) w.push(`(a)seed6壊れ:${aBr.join('')}`); }
      if (!pb) { const cnt = {}; for (const so of SEEDS) { const r = R[`${s}_${so}`]; for (const k of KEYS4) if (!(r && r.pass5[k] === true)) cnt[k] = (cnt[k] || 0) + 1; } w.push(`(b)4本○${nOk}/5[${Object.entries(cnt).map(([k, v]) => k + '×' + v).join(' ')}]`); }
      if (nBr > 2) { const cnt = {}; for (const b of brs) for (const c of b) cnt[c] = (cnt[c] || 0) + 1; w.push(`(c)壊れ${nBr}/5[${Object.entries(cnt).map(([k, v]) => k + v).join(' ')}]`); }
      why[SPANL[s]] = w.join(' '); } }
  const v = sp.length === spans.length ? '通る' : sp.length ? `しだい(${sp.join('・')})` : '通らない';
  return { v, why, sp }; };
const out = []; const P = (x) => out.push(x);
const MODES = { as: '書き手のまま', tol2: '余白2', p13: "⑬'" };
P('# 論証の検査役の数え直し（版0.6。台本 `chk6.js`。draft/out6/table6.js の判定の写しで、出力の行から直接数える）');
P('');
P(`- 読んだ組（20列そろい）：${grps.length}（out5 ${grps.filter((g) => src[g] === 'out5').length}・検査役v05 ${grps.filter((g) => src[g] === '検査役v05').length}・out6 ${grps.filter((g) => src[g] === 'out6').length}・検査役v06 ${grps.filter((g) => src[g] === '検査役v06').length}）。20列がそろわない組：${Object.keys(runs).filter((g) => !full(g)).map((g) => `${g}(${Object.keys(runs[g]).length})`).join('・') || 'なし'}`);
P(`- 作った時刻：${new Date().toISOString()}`);
P('');
P('## 1. 「通る」組の数の数え直し（設計書 0v6.5.2 と比べる。検査役v06 の組は除く）');
P('| 形・地図 | 組 | 書き手のまま | 余白2 | ⑬\' |');
P('|---|---|---|---|---|');
for (const form of ['較正', '固定']) for (const map of ['orig', 'stfix']) { const G = grps.filter((g) => formOf(g) === form && mapOf(g) === map && src[g] !== '検査役v06'); if (!G.length) continue;
  P(`| ${form}・${map === 'orig' ? '元' : '直した'} | ${G.length} | ${Object.keys(MODES).map((m) => G.filter((g) => judge(g, m).v === '通る').length).join(' | ')} |`); }
P('');
P('## 2. ⑬ の物差し：K0 と KO2（仕組みなし・オーナーが採った基準）の12の世界の最小と、KO2 が K0 と対で「壊れ」になるか');
P('| 地図 | 段の比 | K0 の最小（seed 6・18・30・42・54） | KO2 の最小 | K0 の5 seed の幅 | KO2 の ⑬ が K0 と対で壊れ（書き手のまま）の seed | 余白2 で壊れ |');
P('|---|---|---|---|---|---|---|');
for (const map of ['orig', 'stfix']) for (const s of SPANS) { const k0 = SEEDS.map((so) => baseOf(map, 'K0', s, so)), ko = SEEDS.map((so) => baseOf(map, map === 'orig' ? 'KO2' : 'KO2', s, so)); if (!k0.every(Boolean) || !ko.every(Boolean)) continue;
  const m0 = k0.map((x) => Math.min(...x.c13)), m2 = ko.map((x) => Math.min(...x.c13));
  const brA = SEEDS.filter((so, i) => k0[i].passB['⑬'] && !ko[i].passB['⑬']); const brT = SEEDS.filter((so, i) => k0[i].passB['⑬'] && !ko[i].passB['⑬'] && m2[i] < m0[i] - 1);
  P(`| ${map === 'orig' ? '元' : '直した'} | ${SPANL[s]} | ${m0.join('・')} | ${m2.join('・')} | ${Math.min(...m0)}〜${Math.max(...m0)} | ${brA.length ? brA.join('・') : 'なし'} | ${brT.length ? brT.join('・') : 'なし'} |`); }
P('');
{ const k = baseOf('orig', 'K0', 's45', 6); P(`- 参考：元の地図・4.5・seed 6 の K0 の12の世界の ⑬（上位50のうち開店の前にライバル1軒以上）：${k.c13.join('/')}`); }
P('');
P('## 3. m8 の強さ（C1）と段差なしの式（C2）：3通りの数え方 × 較正・固定');
const c1 = [['0.5', 'A_m8_lo'], ['0.5625', 'C1_m8_k05625'], ['0.625', 'X_m8_k0625'], ['0.6875', 'C1_m8_k06875'], ['0.75', 'A_m8_mid'], ['0.8125', 'C1_m8_k08125'], ['0.875', 'X_m8_k0875'], ['0.9375', 'C1_m8_k09375'], ['1.0', 'A_m8_hi']];
const c2 = [['0.5', 'C2_m8c_k05'], ['0.625', 'C2_m8c_k0625'], ['0.75', 'C2_m8c_k075'], ['0.875', 'C2_m8c_k0875'], ['1.0', 'C2_m8c_k10']];
const ab = (v) => (v === '通る' ? '○' : v === '通らない' ? '×' : '△');
for (const [nm, L] of [['m8（段差あり）', c1], ['m8c（段差なし）', c2]]) { P(`### ${nm}`); P(`| 形 | 数え方 | ${L.map((x) => 'k ' + x[0]).join(' | ')} |`); P(`|---|---|${L.map(() => '---').join('|')}|`);
  for (const form of ['較正', '固定']) for (const m of Object.keys(MODES)) P(`| ${form} | ${MODES[m]} | ${L.map(([, g]) => { const gg = form === '固定' ? 'F_' + g : g; return runs[gg] && full(gg) ? ab(judge(gg, m).v) : '—'; }).join(' | ')} |`);
  P(''); }
P('- ○＝通る、△＝段の比しだい、×＝通らない。');
P('');
P('## 4. 格子（C3）：3通りの数え方 × 較正・固定。○の所が「つながった帯・角」か「飛び飛び」か');
const grids = [
  ['m4 家賃 r ＼ m7 競合 e', ['0.9', '0.7', '0.5'], ['1', '0.5', '0'], (r, e) => ({ '0.7|0.5': 'B_m4m7_mid', '0.5|0': 'X_m4hi_m7hi' }[`${r}|${e}`] || `C3_m4r0${r.slice(2)}_m7e${e === '0.5' ? '05' : e}`)],
  ['m4 家賃 r ＼ m8 k', ['0.9', '0.7', '0.5'], ['0.5', '0.75', '1.0'], (r, k) => ({ '0.7|0.75': 'B_m4m8_mid', '0.5|0.5': 'X_m4hi_m8lo' }[`${r}|${k}`] || `C3_m4r0${r.slice(2)}_m8k${{ '0.5': '05', '0.75': '075', '1.0': '10' }[k]}`)],
  ['m7 競合 e ＼ m8 k', ['1', '0.5', '0'], ['0.5', '0.75', '1.0'], (e, k) => ({ '0.5|0.75': 'B_m7m8_mid' }[`${e}|${k}`] || `C3_m7e${e === '0.5' ? '05' : e}_m8k${{ '0.5': '05', '0.75': '075', '1.0': '10' }[k]}`)],
];
for (const [nm, rows, cols, nf] of grids) { P(`### ${nm}`); P(`| 形 | 数え方 | ${rows.map((r) => cols.map((c) => `${r}/${c}`).join(' ')).join(' ‖ ')} |`); P('|---|---|---|');
  for (const form of ['較正', '固定']) for (const m of Object.keys(MODES)) P(`| ${form} | ${MODES[m]} | ${rows.map((r) => cols.map((c) => { const g = (form === '固定' ? 'F_' : '') + nf(r, c); return runs[g] && full(g) ? ab(judge(g, m).v) : '—'; }).join(' ')).join(' ‖ ')} |`);
  P(''); }
P('- 列の並び：行（左の値）ごとに、右の値を左から右へ。○＝通る・△＝しだい・×＝通らない。');
P('');
P('## 5. 通らない・しだいの理由（書き手のまま・較正・元の地図。満たさない段の比ごとに (a)(b)(c) のどれで落ちたか）');
P('| 組 | 判定 | 2.14 | 4.5 | 6.5 | 7.9 |'); P('|---|---|---|---|---|---|');
const catCnt = {}; const fails = grps.filter((g) => formOf(g) === '較正' && mapOf(g) === 'orig' && src[g] !== '検査役v06');
for (const g of fails) { const J = judge(g, 'as'); if (J.v === '通る') continue; P(`| ${g} | ${J.v} | ${['2.14', '4.5', '6.5', '7.9'].map((s) => J.why[s] || '○').join(' | ')} |`);
  const bad = Object.keys(J.why); const only214 = bad.length === 1 && bad[0] === '2.14'; const only13 = bad.every((s) => /^\(c\)壊れ\d\/5\[⑬\d+\]$/.test(J.why[s]) || /^\(a\)seed6壊れ:⑬$/.test(J.why[s]) || /^\(a\)seed6壊れ:⑬ \(c\)壊れ\d\/5\[⑬\d+\]$/.test(J.why[s]));
  const k = only214 ? '2.14 だけで落ちる' : only13 ? '⑬ だけで落ちる' : 'ほか'; (catCnt[k] = catCnt[k] || []).push(g); }
P('');
for (const [k, v] of Object.entries(catCnt)) P(`- ${k}：${v.length}組（${v.join('・')}）`);
P('');
P('## 6. 線の作りの感度（数え方ごと・形ごとの「通る」組の数。検査役v06 の組は除く）');
P('| 形・地図 | 組 | 数え方 | 線のまま | (a) の seed 6 の条件を外す（(b)(c) だけ） | 2.14 を外す（3つの段の比） | 両方 |'); P('|---|---|---|---|---|---|---|');
for (const form of ['較正', '固定']) { const G = grps.filter((g) => formOf(g) === form && mapOf(g) === 'orig' && src[g] !== '検査役v06');
  for (const m of Object.keys(MODES)) P(`| ${form}・元 | ${G.length} | ${MODES[m]} | ${G.filter((g) => judge(g, m).v === '通る').length} | ${G.filter((g) => judge(g, m, { noA: true }).v === '通る').length} | ${G.filter((g) => judge(g, m, { no214: true }).v === '通る').length} | ${G.filter((g) => judge(g, m, { noA: true, no214: true }).v === '通る').length} |`); }
P('');
P('## 7. H2m（人通り順・働き手順の上2か所の当たり）で落ちる列：組ごとに20列のうち×の数と、人通り順 F・働き手順 W の最大（較正・元の地図）');
P('| 組 | H2m × の列 | F の最大 | W の最大 | M の上位30%の中央 |'); P('|---|---|---|---|---|');
for (const g of fails) { const R = runs[g]; const xs = Object.values(R).filter((r) => r.pass5.H2m !== true).length; if (!xs) continue; const F = Object.values(R).map((r) => (r.H2m || {}).F).filter((v) => v != null), W = Object.values(R).map((r) => (r.H2m || {}).W).filter((v) => v != null);
  P(`| ${g} | ${xs} | ${F.length ? Math.max(...F) : '—'} | ${W.length ? Math.max(...W) : '—'} | ${med(Object.values(R).map((r) => r.mTop))} |`); }
P('');
P('## 8. 検査役v06 の追加の組（`./out/`。PLAN は `PLAN-x.md`）');
P('| 組 | 形 | ⑪k | ⑪m | H1m | H2m | 書き手のまま | 余白2 | ⑬\' | 理由（書き手のまま、満たさない段の比） | M の上位30% 中央・最小〜最大 | 押し出し（中央・最小〜最大） | 覚えた2か所の当たり 2.14・4.5・6.5・7.9 | 無作為 |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const push = (g) => { const d = []; for (const [k, r] of Object.entries(runs[g])) { const [s, so] = k.split('_'); const kb = formOf(g) === '固定' ? baseOf('orig', 'SKO2', s, +so) : baseOf('orig', 'KO2', s, +so); if (!kb) continue; d.push(ATTR.filter((a) => a !== 'kojo').reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (kb.c11[a] || 0)), 0)); } return d; };
const memo1 = (g, s) => { const a = runs[g][`${s}_6`]; if (!a || !a.perM) return null; const opOf = (n) => { const o = (a.mSites || []).find((x) => x.town === n); return o ? o.op : 0; }; const two = Object.entries(a.perM).sort((x, y) => y[1] - x[1] || opOf(y[0]) - opOf(x[0])).slice(0, 2).map(([n]) => n); const h = [], hm = [];
  for (const so of SEEDS.slice(1)) { const b = runs[g][`${s}_${so}`]; if (!b || !b.perM) continue; h.push(two.reduce((t, n) => t + (b.perM[n] || 0), 0) / 24 * 100); hm.push(b.hitM); }
  return h.length ? { two, hit: Math.round(h.reduce((t, x) => t + x, 0) / h.length), hm: med(hm) } : null; };
const rg = (a) => `${med(a)}・${Math.min(...a)}〜${Math.max(...a)}`;
for (const g of grps.filter((g) => src[g] === '検査役v06')) { const R = runs[g]; const c = (k) => Object.values(R).filter((r) => r.pass5[k] === true).length; const J = judge(g, 'as');
  const mm = SPANS.map((s) => memo1(g, s));
  P(`| ${g} | ${formOf(g)} | ${KEYS4.map(c).join(' | ')} | ${J.v} | ${judge(g, 'tol2').v} | ${judge(g, 'p13').v} | ${Object.entries(J.why).map(([s, w]) => s + '：' + w).join('／') || '—'} | ${rg(Object.values(R).map((r) => r.mTop))} | ${rg(push(g))} | ${mm.map((x) => (x ? x.hit + '%' : '—')).join('・')}（${mm[1] ? mm[1].two.join('・') : '—'}） | ${mm.map((x) => (x ? x.hm + '%' : '—')).join('・')} |`); }
P('');
P('## 9. M の勝つ名（20列のうち M の上位30%に入った列の数、検査役v06 の組と比べの組）');
for (const g of ['A_m8_mid', 'C4d_mA_a08', 'F_C4d_mA_a08', ...grps.filter((g) => src[g] === '検査役v06')]) { if (!runs[g]) continue; const cnt = {}; for (const r of Object.values(runs[g])) for (const sObj of r.mSites || []) { /* mSites は利益の順の全 M。上位30%の名は s5.mNames */ } for (const r of Object.values(runs[g])) for (const n of r.s5.mNames || []) cnt[n] = (cnt[n] || 0) + 1;
  P(`- ${g}：${Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${n} ${v}`).join('・') || 'なし'}`); }
P('');
P('## 10. ⑪m の読み方の感度：「勝てる」を「上位30%」でなく「12の世界の平均で黒字（利益>0）」と読んだとき（⑪m を「黒字の M が2か所以上」に置き換え。ほかの線は同じ）');
P('| 形・地図 | 組 | 数え方 | 線のまま（上位30%で2か所） | 黒字で2か所 | 黒字で1か所 |'); P('|---|---|---|---|---|---|');
for (const form of ['較正', '固定']) { const G = grps.filter((g) => formOf(g) === form && mapOf(g) === 'orig' && src[g] !== '検査役v06');
  for (const m of Object.keys(MODES)) P(`| ${form}・元 | ${G.length} | ${MODES[m]} | ${G.filter((g) => judge(g, m).v === '通る').length} | ${G.filter((g) => judge(g, m, { m11pos: 2 }).v === '通る').length} | ${G.filter((g) => judge(g, m, { m11pos: 1 }).v === '通る').length} |`); }
{ const G = grps.filter((g) => formOf(g) === '較正' && mapOf(g) === 'orig' && src[g] !== '検査役v06');
  const add = G.filter((g) => judge(g, 'tol2', { m11pos: 2 }).v === '通る' && judge(g, 'tol2').v !== '通る');
  P(''); P(`- 余白2・較正で、黒字で2か所に読むと新たに通る組：${add.length}（${add.join('・') || 'なし'}）`);
  const k = []; for (const s of SPANS) k.push(`${SPANL[s]}：${SEEDS.map((so) => { const r = baseOf('orig', 'SKO2', s, so); return r ? r.s5.mPos : '—'; }).join('・')}`);
  P(`- KO2（仕組みなし、オーナーが採った形）の黒字の M の数（seed 6・18・30・42・54）：${k.join('／')}`); }
P('');
P('## 11. H2m の線（85%）の感度：人通り順・働き手順の上2か所の当たりの線を変えたとき（較正・元の地図、余白2 の数え方）');
{ const G = grps.filter((g) => formOf(g) === '較正' && mapOf(g) === 'orig' && src[g] !== '検査役v06');
  const row = (lab, o) => { const L = G.filter((g) => judge(g, 'tol2', o).v === '通る'); return `| ${lab} | ${L.length} |`; };
  P('| H2m の線 | 通る組（107のうち） |'); P('|---|---|');
  P(row('85%（線のまま。台本の pass5）', {})); P(row('85%（F・W の丸めた値から数え直し）', { h2: 85 })); P(row('75%', { h2: 75 })); P(row('95%', { h2: 95 })); P(row('H2m を掛けない', { h2: 999 }));
  const add = G.filter((g) => judge(g, 'tol2', { h2: 999 }).v === '通る' && judge(g, 'tol2').v !== '通る'); P(''); P(`- H2m を掛けないと新たに通る組：${add.join('・') || 'なし'}`); }
process.stdout.write(out.join('\n') + '\n');
