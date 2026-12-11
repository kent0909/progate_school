// 判定役 v05（12/8）：out5 の 944本の出力の SUMMARY5・SUMMARY3・SUMMARY 行から、書き手の table5.js・exp5.js を使わずに数え直す。
// 線は PLAN.md 11.1 を自分で式にした（pass5 の値は使わず、kTop・mTop・H2m・wTop の生の値から判定する。pass5 と食い違う行は数える）。
// 使い方：node recount.js > recount.md   （recount.json も書く：sample.js が使う）
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const D5 = path.join(__dirname, '../stationmap-kojo-draft/out5'), D4 = path.join(__dirname, '../stationmap-kojo-draft/out4');
const SP = ['s214', 's45', 's65', 's79'], SPL = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' }, SE = [6, 18, 30, 42, 54];
const CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑪5', '⑫b', '⑬'], AT = ['kojo', 'shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const rd = (f, tag) => { const t = fs.readFileSync(f, 'utf8'); const l = t.split('\n').find((x) => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
const md = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); const n = b.length; if (!n) return null; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const rg = (a) => `${md(a)}・${Math.min(...a)}〜${Math.max(...a)}`;
const out = []; const P = (s) => out.push(s);
// ---- 0. 出力の数・欠け・使い回し・中身と jobs の突き合わせ ----
const jobs = [...fs.readFileSync(path.join(D5, 'jobs5.txt'), 'utf8').split('\n'), ...fs.readFileSync(path.join(D5, 'jobs5b.txt'), 'utf8').split('\n')].filter(Boolean)
  .map((l) => { const m = l.match(/^(\S+) (\S+) (\S+) (.*)$/); return { name: m[1], so: +m[2], env: m[3], json: JSON.parse(m[4]) }; });
const files = fs.readdirSync(D5).filter((f) => /^[ABZ]_.*\.txt$/.test(f));
const hashes = {}; const bad = []; const sum = {};
for (const j of jobs) {
  const f = path.join(D5, j.name + '.txt'); if (!fs.existsSync(f)) { bad.push(j.name + '：出力なし'); continue; }
  const t = fs.readFileSync(f); const h = crypto.createHash('sha256').update(t).digest('hex'); (hashes[h] = hashes[h] || []).push(j.name);
  const s5 = rd(f, 'SUMMARY5'), s3 = rd(f, 'SUMMARY3'), s1 = rd(f, 'SUMMARY');
  if (!s5) { bad.push(j.name + '：SUMMARY5 なし'); continue; }
  if (JSON.stringify(s5.over) !== JSON.stringify(j.json)) bad.push(j.name + '：over が jobs と違う');
  if (s5.SO !== j.so) bad.push(j.name + '：SO が違う');
  if (s5.nSites !== 981 || s5.nTop !== 294 || s5.mN !== 18 || s5.wN !== 7) bad.push(j.name + '：n が違う');
  sum[j.name] = { s5, s3, s1 };
}
const dup = Object.values(hashes).filter((a) => a.length > 1);
const extra = files.filter((f) => !jobs.find((j) => j.name + '.txt' === f));
P('# 判定役 v05 の数え直し（recount.js。書き手の table5.js・exp5.js は使っていない）'); P('');
P(`- jobs5.txt＋jobs5b.txt の行 ${jobs.length}・出力の .txt ${files.length}・jobs にない出力 ${extra.length}・問題 ${bad.length}${bad.length ? '（' + bad.join('／') + '）' : ''}・同じ中身（sha256）の出力の組 ${dup.length}${dup.length ? '（' + dup.map((a) => a.join('=')).join('／') + '）' : ''}`);
// ---- 基準 out4 ----
const base = {};
for (const g of ['K0', 'KO2']) for (const s of SP) for (const so of SE) { const f = path.join(D4, `P_${g}_${s}_so${so}.txt`); const s3 = rd(f, 'SUMMARY3'), s1 = rd(f, 'SUMMARY');
  base[`${g}_${s}_${so}`] = { kTop: s3.kTop, rTop: s3.rTop, rMed: s3.rMed, wTop: s3.wTop, passB: s3.passB, c11: Object.fromEntries(Object.entries(s1.c11).map(([k, v]) => [k, +v.split('/')[0]])), Pref: s1.Pref, wSites: s3.wSites, c12aOK: s1.pass['⑫a'] }; }
// Z と out4 の行
for (const [z, b] of [['Z_KO2_s79', 'KO2_s79_6'], ['Z_KO2_s214', 'KO2_s214_6'], ['Z_K0_s79', 'K0_s79_6'], ['Z_K0_s214', 'K0_s214_6']]) {
  const g = b.split('_')[0], s = b.split('_')[1]; const f4 = path.join(D4, `P_${g}_${s}_so6.txt`), f5 = path.join(D5, z + '.txt');
  const same = ['SUMMARY', 'SUMMARY3', 'SUMMARY4'].map((t) => { const a = rd(f4, t), c = rd(f5, t); delete a.over; delete c.over; return `${t} ${JSON.stringify(a) === JSON.stringify(c) ? '同じ' : '違う'}`; });
  P(`- ${z} と out4 P_${g}_${s}_so6：${same.join('・')}（over の欄を除いて比べた）`); }
P('');
// ---- 自分の線 ----
const myPass = (s5) => ({ '⑪k': s5.kTop >= 3, '⑪m': s5.mTop >= 2, 'H1m': s5.mTop <= 9, 'H2m': (s5.H2m.F == null || s5.H2m.W == null) ? null : (s5.H2m.F < 85 && s5.H2m.W < 85), 'H1w': s5.wTop <= 3 });
let disagree = 0;
const grp = {};
for (const [n, v] of Object.entries(sum)) { const m = n.match(/^([AB]_.+)_(s\d+)_so(\d+)$/); if (!m) continue; (grp[m[1]] = grp[m[1]] || {})[`${m[2]}_${m[3]}`] = v;
  const mp = myPass(v.s5); for (const k of Object.keys(mp)) if (mp[k] !== v.s5.pass5[k]) disagree++; }
P(`- 自分の線と出力の pass5 の食い違い：${disagree}（944本×5本の線）`); P('');
const R = {};
const order = Object.keys(grp).sort();
P('## 1. 組ごとの数（20列）'); P('');
P('| 組 | 列 | ⑪k | ⑪m | H1m | H2m（判定なし） | H1w | 5本 | 4本 | M 上位30%（中央・最小〜最大） | 世界ごとの M | M 利益の中央の KO2 との差（中央） | H1m の余り（9−20列の最大） | H2m F の幅 | H2m W の幅 | Pref の KO2 との差（%の範囲） | 湾岸7か所の利益が KO2 と同じ列 |');
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const g of order) {
  const v = Object.entries(grp[g]); const c = (k) => v.filter(([, x]) => myPass(x.s5)[k] === true).length;
  const nn = v.filter(([, x]) => myPass(x.s5).H2m === null).length;
  const a5 = v.filter(([, x]) => Object.values(myPass(x.s5)).every((y) => y === true)).length;
  const a4 = v.filter(([, x]) => { const p = myPass(x.s5); return p['⑪k'] && p['⑪m'] && p.H1m && p.H2m === true; }).length;
  const mt = v.map(([, x]) => x.s5.mTop); const mw = v.flatMap(([, x]) => x.s5.mWorld);
  const dm = md(v.map(([k, x]) => x.s5.mMed - base['KO2_' + k].rMed));
  const F = v.map(([, x]) => x.s5.H2m.F).filter((x) => x != null), W = v.map(([, x]) => x.s5.H2m.W).filter((x) => x != null);
  const dP = v.map(([k, x]) => 100 * (x.s5.Pref / base['KO2_' + k].Pref - 1));
  const wSame = v.filter(([k, x]) => JSON.stringify(x.s3.wSites.map((o) => o.op)) === JSON.stringify(base['KO2_' + k].wSites.map((o) => o.op))).length;
  R[g] = { n: v.length, k: c('⑪k'), m: c('⑪m'), h1m: c('H1m'), h2m: c('H2m'), nn, h1w: c('H1w'), a5, a4, mt, mw, dm, F, W, dP, wSame };
  P(`| ${g} | ${v.length} | ${R[g].k} | ${R[g].m} | ${R[g].h1m} | ${R[g].h2m}（${nn}） | ${R[g].h1w} | ${a5} | ${a4} | ${rg(mt)} | ${Math.min(...mw)}〜${Math.max(...mw)} | ${dm} | ${9 - Math.max(...mt)} | ${F.length ? Math.min(...F) + '〜' + Math.max(...F) : '—'} | ${W.length ? Math.min(...W) + '〜' + Math.max(...W) : '—'} | ${Math.min(...dP).toFixed(2)}〜${Math.max(...dP).toFixed(2)} | ${wSame}/20 |`);
}
P('');
// ---- 2. 当てはめ（PLAN 11.5 の2 を自分で式に） ----
const brk = (g, k, ref) => { const x = grp[g][k].s5, b = base[`${ref}_${k}`]; return CHK.filter((c) => b.passB[c] && !x.passB[c]); };
const fit = (g, withW) => { const keys = ['⑪k', '⑪m', 'H1m', 'H2m', ...(withW ? ['H1w'] : [])]; const ok = (k) => { const p = myPass(grp[g][k].s5); return keys.every((y) => p[y] === true); };
  const per = {}; for (const s of SP) { const nOk = SE.filter((so) => ok(`${s}_${so}`)).length, nBr = SE.filter((so) => brk(g, `${s}_${so}`, 'K0').length).length;
    per[s] = { a: ok(`${s}_6`), b: nOk >= 3, c: brk(g, `${s}_6`, 'K0').length === 0 && nBr <= 2, nOk, nBr }; }
  const S = SE.filter((so) => base[`K0_s79_${so}`].c12aOK); let c12 = S.length <= 2 ? `分けられない（${S.length}）` : (SE.filter((so) => S.includes(so) && !grp[g][`s79_${so}`].s5.pass['⑫a']).length > S.length / 2 ? '壊す' : '壊さない');
  const okS = SP.filter((s) => per[s].a && per[s].b && per[s].c);
  return { v: okS.length === 4 && c12 !== '壊す' ? '通る' : okS.length ? '段の比しだい（' + okS.map((s) => SPL[s]).join('・') + '）' : '通らない', per, c12 }; };
P('## 2. 当てはめ（自分の式）'); P('');
P('| 組 | 5本 | 4本（H1w を除く） | 段の比ごと（5本：○の seed 数／壊れの seed 数） | ⑫a |'); P('|---|---|---|---|---|');
for (const g of order) { const f5 = fit(g, true), f4 = fit(g, false); R[g].fit5 = f5.v; R[g].fit4 = f4.v;
  P(`| ${g} | ${f5.v} | ${f4.v} | ${SP.map((s) => `${SPL[s]}:${f5.per[s].nOk}/${f5.per[s].nBr}`).join(' ')} | ${f5.c12} |`); }
P('');
// ---- 3. 壊れ（K0 と対・KO2 と対）と、どこに出たか ----
P('## 3. 壊れ（⑫a を除く。列の数。K0 と対／KO2 と対。K0 と対の出た段の比:seed）'); P('');
P('| 組 | K0 と対 | KO2 と対 | K0 と対の場所 |'); P('|---|---|---|---|');
for (const g of order) { const c0 = {}, c2 = {}, wh = []; for (const k of Object.keys(grp[g])) { const a = brk(g, k, 'K0'), b = brk(g, k, 'KO2'); a.forEach((c) => (c0[c] = (c0[c] || 0) + 1)); b.forEach((c) => (c2[c] = (c2[c] || 0) + 1)); if (a.length) wh.push(`${SPL[k.split('_')[0]]}:${k.split('_')[1]}${a.join('')}`); }
  const f = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join('・') || 'なし'; R[g].brk0 = c0; R[g].brk2 = c2;
  P(`| ${g} | ${f(c0)} | ${f(c2)} | ${wh.join(' ')} |`); }
P('');
// ---- 4. 押し出し ----
P('## 4. 押し出し（属性ごとの上位30%の数の KO2 との差。中央（最小〜最大））'); P('');
P(`| 組 | ${AT.join(' | ')} |`); P(`|---|${AT.map(() => '---').join('|')}|`);
for (const g of order) { R[g].push = {}; P(`| ${g} | ${AT.map((a) => { const d = Object.entries(grp[g]).map(([k, x]) => x.s5.c11[a] - base['KO2_' + k].c11[a]); R[g].push[a] = d; return `${md(d)}（${Math.min(...d)}〜${Math.max(...d)}）`; }).join(' | ')} |`); }
P('');
// ---- 5. 名（段の比ごとに5 seed の和と共通） ----
P('## 5. M の上位30%の名：段の比ごとに5 seed の「どれかに出た名の数・全部に出た名の数」と共通の名'); P('');
P('| 組 | 段の比 | 5 seed の M の数 | 和・共通（差） | 共通の名 |'); P('|---|---|---|---|---|');
for (const g of order) { R[g].names = {}; for (const s of SP) { const L = SE.map((so) => grp[g][`${s}_${so}`].s5.mNames); const u = [...new Set(L.flat())], c = u.filter((t) => L.every((l) => l.includes(t)));
  R[g].names[s] = { cnt: L.map((l) => l.length), u: u.length, c: c.length, cn: c }; P(`| ${g} | ${SPL[s]} | ${L.map((l) => l.length).join('・')} | ${u.length}・${c.length}（${u.length - c.length}） | ${c.join('・')} |`); } }
P('');
// 名の差の幅
const diffs = (pre) => order.filter((g) => pre(g)).flatMap((g) => SP.map((s) => R[g].names[s].u - R[g].names[s].c));
const EFF = (g) => /^A_m(1|2|4|7|8|9)_/.test(g);
const effGood = (g) => EFF(g) && R[g].names && SP.some((s) => R[g].names[s].u > 0);
P(`- 差（和−共通）の幅：A の効いた6案の全点 ${Math.min(...diffs(EFF))}〜${Math.max(...diffs(EFF))}、A の効いた6案の中・上 ${Math.min(...diffs((g) => EFF(g) && !/_lo$/.test(g)))}〜${Math.max(...diffs((g) => EFF(g) && !/_lo$/.test(g)))}、B ${Math.min(...diffs((g) => g.startsWith('B_')))}〜${Math.max(...diffs((g) => g.startsWith('B_')))}`);
const always = (t, pre) => order.filter(pre).map((g) => [g, SP.filter((s) => R[g].names[s].cn.includes(t)).length, SP.filter((s) => R[g].names[s].u > 0).length]);
for (const t of ['南千住7丁目', '町屋1丁目']) P(`- ${t} が「5 seed 全部に出た名」に入る段の比の数／M が出た段の比の数：` + always(t, (g) => EFF(g) || g.startsWith('B_')).map(([g, a, b]) => `${g} ${a}/${b}`).join('・'));
P('');
// ---- 6. 湾岸の H1w：2.14 の列 ----
P('## 6. H1w の列：段の比ごとの ○ の数（20列の内訳）'); P('');
for (const g of order) { const by = SP.map((s) => SE.filter((so) => myPass(grp[g][`${s}_${so}`].s5).H1w).length); R[g].h1wBy = by; }
const h1wPat = {}; for (const g of order) { const k = R[g].h1wBy.join('・'); (h1wPat[k] = h1wPat[k] || []).push(g); }
for (const [k, v] of Object.entries(h1wPat)) P(`- 2.14・4.5・6.5・7.9 の ○ の seed 数 ${k}：${v.length}組（${v.join('・')}）`);
P('');
fs.writeFileSync(path.join(__dirname, 'recount.json'), JSON.stringify({ R, grpKeys: order }, null, 0));
// 生の値を引く道具（sample で使う）
fs.writeFileSync(path.join(__dirname, 'raw5.json'), JSON.stringify(Object.fromEntries(Object.entries(sum).map(([n, v]) => [n, { ...v.s5, wSites: v.s3 && v.s3.wSites }]))));
process.stdout.write(out.join('\n') + '\n');
