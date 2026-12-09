// 版0.6 の表（PLAN.md 12.1・12.9・12.10 を式に写す。出力の行を並べるだけ。手で写さない）
// 入力：out6/*.txt（新しく回した組）、out5/{A,B}_*.txt（版0.5）、../stationmap-kojo-v05-reasoning/out/X_*.txt（論証の検査役の追加）、
//       基準：out4/P_K0_*・P_KO2_*（元の地図）、out6/C5_K0_*・C5_KO2_*（駅を直した地図）
// 使い方：node out6/table6.js > out6/table6.md
const fs = require('fs');
const path = require('path');
const D6 = __dirname, DR = path.join(D6, '..');
const D5 = path.join(DR, 'out5'), D4 = path.join(DR, 'out4'), DX = path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out');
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
const rng = (a) => { const b = a.filter((v) => v != null && !Number.isNaN(v)); return b.length ? `${fmt(med(b))}・${fmt(Math.min(...b))}〜${fmt(Math.max(...b))}` : '—'; };
const fmt = (x) => (x == null ? '—' : Number.isInteger(x) ? String(x) : x.toFixed(Math.abs(x) < 10 ? 2 : 0));
const num = (c) => Object.fromEntries(Object.entries(c || {}).map(([k, v]) => [k, +String(v).split('/')[0]]));
const rec = (t) => { const s5 = tag(t, 'SUMMARY5'); if (!s5) return null; const s1 = tag(t, 'SUMMARY') || {}; const s6 = tag(t, 'SUMMARY6');
  return { s5, pass5: s5.pass5, passB: s5.passB, c11: num(s5.c11 || s1.c11), mTop: s5.mTop, wTop: s5.wTop != null ? s5.wTop : (tag(t, 'SUMMARY3') || {}).wTop, perM: s5.perM, mSites: s5.mSites, hitM: s5.hitM, Pref: s5.Pref, topLine: s5.topLine,
    c13: c13(t), lift: c13p(t), best: s1.kojo ? s1.kojo.kTopBest - s1.kojo.kTopBestW : null, s6 }; };
// 基準
const base = {};
const baseOf = (map, g, s, so) => base[`${map}|${g}_${s}_${so}`];
for (const s of SPANS) for (const so of SEEDS) {
  for (const g of ['K0', 'KO2']) { const t = rd(path.join(D4, `P_${g}_${s}_so${so}.txt`)); const s3 = tag(t, 'SUMMARY3'); const s1 = tag(t, 'SUMMARY') || {};
    if (s3) base[`orig|${g}_${s}_${so}`] = { passB: s3.passB, c11: num(s1.c11), wTop: s3.wTop, mTop: s3.rTop, c13: c13(t), lift: c13p(t), Pref: null }; }
  const sk = rec(rd(path.join(D6, `S_KO2_${s}_so${so}.txt`))); if (sk) { base[`orig|SKO2_${s}_${so}`] = sk; if (base[`orig|KO2_${s}_${so}`]) base[`orig|KO2_${s}_${so}`].Pref = sk.Pref; }
  for (const g of ['K0', 'KO2']) { const r = rec(rd(path.join(D6, `C5_${g}_${s}_so${so}.txt`))); if (r) base[`stfix|${g}_${s}_${so}`] = r; }
}
// 組
const runs = {}; const src = {};
const load = (dir, re, label) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir)) { const m = f.match(/^(.+)_(s\d+)_so(\d+)\.txt$/); if (!m || !re.test(m[1])) continue; const r = rec(rd(path.join(dir, f))); if (!r) continue; (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = r; src[m[1]] = label; } };
load(D5, /^[AB]_/, 'out5');
load(DX, /^X_/, '検査役');
load(D6, /^(?!S_KO2$|C5_K0$|C5_KO2$)/, 'out6');
const mapOf = (g) => (/^(F_)?C5_/.test(g) ? 'stfix' : 'orig');
const formOf = (g) => (/^F_/.test(g) ? '固定' : '較正');
const grps = Object.keys(runs).sort((a, b) => (formOf(a) === formOf(b) ? a.localeCompare(b) : formOf(a) === '較正' ? -1 : 1));
// jobs の数と出力の数
const jl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/)[0]) : []);
const jobs = [...jl(path.join(D6, 'jobs6.txt')), ...jl(path.join(D6, 'jobs6b.txt'))];
const have = jobs.filter((j) => { const t = rd(path.join(D6, j + '.txt')); return t && /^SUMMARY6 /m.test(t); });
const miss = jobs.filter((j) => !have.includes(j));
// 置き値の資料（PLAN 12.8・設計書 版0.6 の資料の章。名の部分ごと）
const dataOf = (g) => {
  const L = [];
  if (/mA_a08/.test(g)) L.push('a 0.8＝地図のメッシュ（M≈住宅地）');
  if (/mA_a05/.test(g)) L.push('a 0.5＝板橋区の町丁目の表');
  if (/mA_a07/.test(g)) L.push('a 0.7＝資料なし（間の点）');
  // 条件つきの形（c4-cD＝m8・cW＝m2・cE＝m7）は名に m の番号がないので、ここで足す（出力を見たあとに直した：PLAN-after 12.C）
  if (/_cD_/.test(g)) L.push('cD＝m8 を住む人の多い M だけ（day は地図のメッシュ）。強さ k の値は資料なし');
  if (/_cW_/.test(g)) L.push('cW＝m2 を働き手の多い M だけ（W は地図のメッシュ）。b の値は資料なし');
  if (/_cE_/.test(g)) L.push('cE＝m7 をラーメン店のない M だけ（OSM）。e の値は資料なし');
  if (/m8|m9/.test(g)) L.push('m8/m9：向き（M は住宅地に近い）は地図のメッシュにある。強さ k の値は資料なし');
  if (/m1(?!0)/.test(g)) L.push('m1：外で食べる約5〜15%（論文の図の目読み）。m_C の値とは結んでいない');
  if (/m2/.test(g)) L.push('m2：工場の中で食べる昼が多い（論文の図）。b の値は資料なし');
  if (/m4|floor/.test(g)) L.push('m4/下限：家賃の資料は取れなかった');
  if (/m7/.test(g)) L.push('m7：M の 500m のラーメン店 中央1（count.txt §6）。e の値は資料なし');
  if (/m3|m5|m6|m10/.test(g)) L.push('資料なし');
  if (/C5_/.test(g)) L.push('駅＝元の記録の最寄り駅（資料）');
  if (/R1a|R1b/.test(g)) L.push('R1 の線：資料なし');
  if (/act/.test(g)) L.push('値段の打ち手：工業団地の店は駅の店より高い（記事1本）');
  if (/play/.test(g)) L.push('遊ぶたびの揺れ σ：資料なし');
  return L.length ? L.join('／') : '—';
};
// 判定
const lok = (v) => v != null && v >= 0.5 && v <= 1.5;
const broke = (g, s, so, mode) => { const b = baseOf(mapOf(g), 'K0', s, so); const r = runs[g][`${s}_${so}`]; if (!b || !r) return null;
  return CHK.filter((c) => { if (!(b.passB[c] && !r.passB[c])) return false; if (c !== '⑬') return true; if (mode === 'as') return true; if (mode === 'tol2') return Math.min(...r.c13) < Math.min(...b.c13) - 1; return false; })
    .concat(mode === 'p13' && lok(b.lift) && !lok(r.lift) ? ["⑬'"] : []); };
const ok4 = (r) => r && KEYS4.every((k) => r.pass5[k] === true);
const judge = (g, mode) => {
  const R = runs[g]; const sp = []; const det = [];
  for (const s of SPANS) { const aBr = broke(g, s, 6, mode); const nOk = SEEDS.filter((so) => ok4(R[`${s}_${so}`])).length; const nBr = SEEDS.filter((so) => { const b = broke(g, s, so, mode); return b && b.length; }).length;
    const pa = ok4(R[`${s}_6`]) && aBr && !aBr.length, pb = nOk >= 3, pc = nBr <= 2 && aBr && !aBr.length; if (pa && pb && pc) sp.push(SPANL[s]); det.push(`${nOk}/${nBr}`); }
  let c12 = '—'; const S = SEEDS.filter((so) => { const b = baseOf(mapOf(g), 'K0', 's79', so); return b && b.passB['⑫a']; });
  if (SEEDS.every((so) => R[`s79_${so}`])) { if (S.length <= 2) c12 = `分けられない(${S.length})`; else { const x = S.filter((so) => !R[`s79_${so}`].passB['⑫a']).length; c12 = x > S.length / 2 ? `壊す(${x}/${S.length})` : `壊さない(${x}/${S.length})`; } }
  const v = sp.length === 4 && !/^壊す/.test(c12) ? '通る' : sp.length ? `しだい(${sp.join('・')})` : '通らない';
  return { v, det: det.join(' '), c12 };
};
const push = (g) => { const d = []; for (const [k, r] of Object.entries(runs[g])) { const kb = mapOf(g) === 'stfix' ? baseOf('stfix', 'KO2', ...k.split('_').map((x, i) => (i ? +x : x))) : (formOf(g) === '固定' ? baseOf('orig', 'SKO2', ...k.split('_').map((x, i) => (i ? +x : x))) : baseOf('orig', 'KO2', ...k.split('_').map((x, i) => (i ? +x : x)))); if (!kb) continue; d.push(ATTR.filter((a) => a !== 'kojo').reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (kb.c11[a] || 0)), 0)); } return d; };
const memo1 = (g, s) => { const a = runs[g][`${s}_6`]; if (!a || !a.perM) return null; const opOf = (n) => { const o = (a.mSites || []).find((x) => x.town === n); return o ? o.op : 0; }; const two = Object.entries(a.perM).sort((x, y) => y[1] - x[1] || opOf(y[0]) - opOf(x[0])).slice(0, 2).map(([n]) => n); /* 同じ数なら利益の順（PLAN 12.9） */ const h = []; const hm = [];
  for (const so of SEEDS.slice(1)) { const b = runs[g][`${s}_${so}`]; if (!b || !b.perM) continue; h.push(two.reduce((t, n) => t + (b.perM[n] || 0), 0) / 24 * 100); hm.push(b.hitM); }
  return h.length ? { two, hit: Math.round(h.reduce((t, x) => t + x, 0) / h.length), hm: med(hm), n: h.length } : null; };
const out = []; const P = (x) => out.push(x);
P('# out6 の表（版0.6。台本 `out6/table6.js` が出力の行を並べる。線と当てはめは PLAN.md 12.1、暗記は 12.9）');
P('');
P(`- out6 の jobs（jobs6.txt＋jobs6b.txt）：${jobs.length}本。出力のある本数：${have.length}。**回していない（出力がない）本数：${miss.length}**${miss.length ? '（' + [...new Set(miss.map((j) => j.replace(/_s\d+_so\d+$/, '')))].slice(0, 20).join('・') + (miss.length ? ' ほか' : '') + '）' : ''}`);
P(`- 読んだ組：${grps.length}（out5 ${grps.filter((g) => src[g] === 'out5').length}・検査役 ${grps.filter((g) => src[g] === '検査役').length}・out6 ${grps.filter((g) => src[g] === 'out6').length}）。20列がそろわない組：${grps.filter((g) => Object.keys(runs[g]).length < 20).map((g) => `${g}(${Object.keys(runs[g]).length})`).join('・') || 'なし'}`);
P(`- 作った時刻：${new Date().toISOString()}`);
P('- 形：較正＝地図全体の較正で P_ref を合わせ直す（版0.5 と同じ）。固定＝P_ref を同じ段の比・seed の KO2 の値に固定（J1）。地図：元／直した（駅を元の記録の最寄り駅に直した地図、C5）。');
P('');
P('## 1. 頭に置く事実：K0（仕組みなし）自身の ⑬ の12の世界の最小（線は25）');
P('');
P('| 地図 | 段の比 | seed 6・18・30・42・54 の K0 の ⑬ の最小 | K0 の ⑬ が○の seed |');
P('|---|---|---|---|');
for (const m of ['orig', 'stfix']) for (const s of SPANS) { const r = SEEDS.map((so) => baseOf(m, 'K0', s, so)); if (!r.some(Boolean)) continue; P(`| ${m === 'orig' ? '元' : '直した'} | ${SPANL[s]} | ${r.map((x) => (x && x.c13 ? Math.min(...x.c13) : '—')).join('・')} | ${r.filter((x) => x && x.passB['⑬']).length}/5 |`); }
P('');
P('## 2. 全部の組：4本の○の数（20列）・当てはめ（壊れの⑬ を3通り）・押し出し・壊れ・置き値の資料');
P('');
P('当てはめの「段の比ごとの n/b」は、その段の比で4本が○の seed の数／壊れた seed の数（書き手のままの数え方）。押し出し＝工場でない5属性の上位30%の数の、同じ列の KO2 との差の負の部分の和（20列の中央・最小〜最大）。');
P('');
P('| 組 | 形 | 地図 | 列 | ⑪k | ⑪m | H1m | H2m | 当てはめ：書き手のまま | 余白2 | ⑬\' | ⑫a(7.9) | 段の比ごとの n/b | M の上位30% 中央・最小〜最大 | 押し出し | 置き値の資料 |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const verdicts = {};
for (const g of grps) { const v = Object.values(runs[g]); const c = (k) => v.filter((r) => r.pass5[k] === true).length;
  const a = judge(g, 'as'), b = judge(g, 'tol2'), p = judge(g, 'p13'); verdicts[g] = { as: a.v, tol2: b.v, p13: p.v };
  P(`| ${g} | ${formOf(g)} | ${mapOf(g) === 'orig' ? '元' : '直した'} | ${v.length} | ${c('⑪k')} | ${c('⑪m')} | ${c('H1m')} | ${c('H2m')} | ${a.v} | ${b.v} | ${p.v} | ${a.c12} | ${a.det} | ${rng(v.map((r) => r.mTop))} | ${rng(push(g))} | ${dataOf(g)} |`); }
P('');
const cnt = (mode, form) => grps.filter((g) => formOf(g) === form && verdicts[g][mode] === '通る');
for (const form of ['較正', '固定']) for (const mode of ['as', 'tol2', 'p13']) { const L = cnt(mode, form); P(`- ${form}の形で「通る」（${{ as: '書き手のまま', tol2: '余白2', p13: "⑬'" }[mode]}）：${L.length}組${L.length ? '：' + L.join('・') : ''}`); }
P('');
P('## 3. 「通る」組（どれか1つの数え方で）の一覧：4本・⑬ 3通り・資料・暗記(i)・押し出しを同じ行に');
P('');
P('| 組 | 形 | 書き手のまま | 余白2 | ⑬\' | 置き値の資料 | 暗記(i) 覚えた2か所の当たり 2.14・4.5・6.5・7.9 | 無作為の当たり hitM 中央 | 押し出し |');
P('|---|---|---|---|---|---|---|---|---|');
for (const g of grps) { const V = verdicts[g]; if (![V.as, V.tol2, V.p13].includes('通る')) continue; const m = SPANS.map((s) => memo1(g, s));
  P(`| ${g} | ${formOf(g)} | ${V.as} | ${V.tol2} | ${V.p13} | ${dataOf(g)} | ${m.map((x) => (x ? `${x.hit}%` : '—')).join('・')} | ${m.map((x) => (x ? `${fmt(x.hm)}%` : '—')).join('・')} | ${rng(push(g))} |`); }
P('');
P('## 4. 壊れの中身（書き手のまま。20列で K0 と対で壊れた検査の名と数）');
P('');
P('| 組 | 壊れた列 | 検査ごとの数 | ⑬ が壊れた列の最小（K0 の最小） |');
P('|---|---|---|---|');
for (const g of grps) { const cntc = {}; let nb = 0; const m13 = []; for (const k of Object.keys(runs[g])) { const [s, so] = k.split('_'); const b = broke(g, s, +so, 'as'); if (!b) continue; if (b.length) nb++; for (const c of b) cntc[c] = (cntc[c] || 0) + 1; if (b.includes('⑬')) { const kb = baseOf(mapOf(g), 'K0', s, +so); m13.push(`${SPANL[s]}/${so}:${Math.min(...runs[g][k].c13)}(${Math.min(...kb.c13)})`); } }
  P(`| ${g} | ${nb}/${Object.keys(runs[g]).length} | ${Object.entries(cntc).map(([c, n]) => `${c}${n}`).join('・') || '—'} | ${m13.join(' ') || '—'} |`); }
P('');
P('## 5. 湾岸の上位30%（H1w の数。M の案の当てはめには掛けない。決定⑭）');
P('');
P('| 組 | 湾岸の上位30%（20列の中央・最小〜最大） | KO2 の同じ列と同じ数の列 |');
P('|---|---|---|');
{ const kb = []; for (const s of SPANS) for (const so of SEEDS) { const b = baseOf('orig', 'KO2', s, so); if (b) kb.push(b.wTop); } P(`| KO2（元の地図の基準） | ${rng(kb)} | — |`); }
for (const g of grps) { const w = []; let same = 0, n = 0; for (const [k, r] of Object.entries(runs[g])) { const [s, so] = k.split('_'); const b = baseOf(mapOf(g), 'KO2', s, +so); w.push(r.wTop); if (b) { n++; if (b.wTop === r.wTop) same++; } } P(`| ${g} | ${rng(w)} | ${same}/${n} |`); }
P('');
P('## 6. 営業時間も選ぶ利益で数えた M の上位30%（SUMMARY の kTopBest−kTopBestW。報告だけ）');
P('');
P('| 組 | 通しの M | 営業時間も選ぶ M |');
P('|---|---|---|');
for (const g of grps) { const a = Object.values(runs[g]).map((r) => r.mTop), b = Object.values(runs[g]).map((r) => r.best); P(`| ${g} | ${rng(a)} | ${rng(b)} |`); }
P('');
P('## 7. 暗記 (i)：seed 6 で上位30%の世界が多い M の2か所を覚え、seed 18〜54 で選んだときの当たり（全部の組・全部の段の比）');
P('');
P('| 組 | 段の比 | 覚えた2か所 | 当たり | 無作為の当たり hitM 中央 |');
P('|---|---|---|---|---|');
for (const g of grps) for (const s of SPANS) { const m = memo1(g, s); if (!m) continue; P(`| ${g} | ${SPANL[s]} | ${m.two.join('・')} | ${m.hit}% | ${fmt(m.hm)}% |`); }
P('');
// 判定 J9：台本（allk5・allk6）の H2m は百分率を整数に丸めてから85未満を見る。丸めた値がちょうど85の列は、丸める前は 84.5〜85.49 で、丸め方で○×が変わりうる。その列を全部出す（台本は回し直さない）
P('## 8. H2m の丸め（判定 J9）：丸めた値がちょうど85の列（丸める前の値で比べると○×が変わりうる列）');
P('');
const j9 = []; for (const g of grps) for (const [k, r] of Object.entries(runs[g])) { const h = r.s5.H2m || {}; if (h.F === 85 || h.W === 85) j9.push(`${g} ${k}（人通り順 ${h.F}%・働き手順 ${h.W}%）`); }
P(j9.length ? j9.map((x) => `- ${x}`).join('\n') : `- なし（${grps.length}組の全部の列で、丸めた H2m が85の列はない。丸めは○×を変えていない）`);
P('');
process.stdout.write(out.join('\n') + '\n');
