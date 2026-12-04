// 版0.4（直しの担当、12/4）：out4/ の SUMMARY・SUMMARY3・SUMMARY4 から表を作る（PLAN.md 10.6。線・規則の式は PLAN.md 7.4・9.3・10.2 を写した。数を並べ、規則を機械で当てる。手で写さない）。
// 使い方：node table4.js > table4.md
const fs = require('fs'), path = require('path'); const O = __dirname, O3 = path.join(__dirname, '../out3');
const S = {}, S3 = {}, S4 = {}, RAW = {};
const load = (dir, pre) => { for (const f of fs.readdirSync(dir).filter((f) => /^[A-Z][0-9]?_.*\.txt$/.test(f))) { const t = fs.readFileSync(path.join(dir, f), 'utf8'); const k = pre + f.replace('.txt', '');
  const m = t.match(/^SUMMARY (.*)$/m), m3 = t.match(/^SUMMARY3 (.*)$/m), m4 = t.match(/^SUMMARY4 (.*)$/m);
  if (m) S[k] = JSON.parse(m[1]); if (m3) S3[k] = JSON.parse(m3[1]); if (m4) S4[k] = JSON.parse(m4[1]);
  RAW[k] = t.split('\n').filter((l) => !/^(SUMMARY4 |版0\.4 の報告)/.test(l)).join('\n'); } };
load(O, ''); load(O3, 'out3:');
const p = (x) => console.log(x);
const spans = ['s214', 's45', 's65', 's79'], seeds = ['6', '18', '30', '42', '54'];
const kN = ['⑪k', 'H1', 'H2', 'H3'];
const W = { W0: (n, w) => ({ a: w >= Math.max(2, Math.ceil(0.1 * n)), b: w <= Math.floor(n / 2) }), W1: (n, w) => (n >= 4 ? W.W0(n, w) : null),
  W2: (n, w) => (n >= 2 ? { a: w >= 1, b: w <= Math.floor(n / 2) } : null), W3: (n, w, h) => (n >= 1 && h != null ? { a: h >= 10, b: h <= 50 } : null) };
const wj = (s3, k) => { if (!s3) return null; const r = W[k](s3.wN, s3.wTop, s3.hitW); return r ? r.a && r.b && s3.wpass.H2w && s3.wpass.H3w : null; };
const wf = (s3, k) => { if (!s3) return '—'; const r = W[k](s3.wN, s3.wTop, s3.hitW); return r ? `${r.a ? '○' : '×'}${r.b ? '○' : '×'}` : '判定なし'; };
// 基準（K0）の対：同じ地図・段の比・seed・capLunch
const base = (k) => { let m;
  if ((m = k.match(/^P_KO2T?_(s\d+)_so(\d+)$/))) return `P_K0_${m[1]}_so${m[2]}`;
  if ((m = k.match(/^[RSUV]_.*_(s\d+)$/))) return `P_K0_${m[1]}_so6`;
  if ((m = k.match(/^T_n\w+_cap(\d+)_(s\d+)$/))) return m[1] === '45' ? `P_K0_${m[2]}_so6` : `T0_K0_cap${m[1]}_${m[2]}`;
  if ((m = k.match(/^Q_(\w+?)_KO2_(s\d+)$/))) return `Q_${m[1]}_K0_${m[2]}`;
  return null; };
const brk = (k) => { const b = base(k); if (!b) return []; if (!S[k] || !S[b]) return ['（基準の出力なし）']; return Object.keys(S[k].kojo.passB).filter((c) => c !== '⑫a' && S[b].kojo.passB[c] && !S[k].kojo.passB[c]); };
const hdr = '| 列 | 段の比 | seed | 候補地 | 上位30%の線（万円） | 工場の上位30% | ⑪k・H1・H2・H3 | 湾岸 上位/数（中央） | ⑪w・H1w の4案（W0／W1／W2／W3） | H2w | H3w | 湾岸を無作為に選んで当たる（hitW） | 働き手のいちばん多い湾岸を選ぶ規則の当たり | 世界ごとの上位30%の湾岸の数 | 湾岸の中央・全体の中央 | ⑫a のほかで壊れた（K0 と対で） | ⑫a 段1 | capLunch |';
const sep = '|' + '---|'.repeat(18);
const spanOf = (k) => (k.match(/_(s\d+)(_|$)/) || [])[1] || '—', seedOf = (k) => (k.match(/_so(\d+)$/) || [, '6'])[1];
const row = (k) => { const s = S[k], s3 = S3[k], s4 = S4[k]; if (!s) return `| ${k} | ${spanOf(k)} | ${seedOf(k)} | （出力なし） |`;
  return `| ${k} | ${spanOf(k)} | ${seedOf(k)} | ${s3.nSites} | ${s3.topLine} | ${s.kojo.kTop}/${s3.kojoN} | ${kN.map((n) => (s.kojo.kpass[n] ? '○' : '×')).join('')} | ${s3.wTop}/${s3.wN}（${s3.wMed}） | ${['W0', 'W1', 'W2', 'W3'].map((x) => wf(s3, x)).join('／')} | ${s3.wpass.H2w ? '○' : '×'} | ${s3.wpass.H3w ? '○' : '×'} | ${s3.hitW == null ? '—' : s3.hitW + '%'} | ${s4 ? `${s4.topW || '—'} ${s4.hitTopW == null ? '—' : s4.hitTopW + '%'}` : '—'} | ${s4 ? s4.wWorld.join('・') : '—'} | ${s3.wMed}・${s3.allMed} | ${brk(k).join('・') || 'なし'} | ${s.c12a['1']} | ${s3.capLunch} |`; };
const table = (title, keys) => { p(`\n## ${title}\n`); p(hdr); p(sep); for (const k of keys) p(row(k)); };
// 0. 頭：回した本数と回していない組
const jobs = fs.readFileSync(path.join(O, 'jobs4.txt'), 'utf8').trim().split('\n').map((l) => l.split(' ')[0]);
const done = jobs.filter((n) => S4[n]); const missing = jobs.filter((n) => !S4[n]);
p('# out4/ の表（版0.4。day＝1・K12・γ・正本ではない。table4.js が SUMMARY・SUMMARY3・SUMMARY4 から作った）\n');
p(`- **回した本数：${done.length}／${jobs.length}**（jobs4.txt の行。SUMMARY4 のある出力）。**回していない（出力のない）組：${missing.length} 本**${missing.length ? '：' + missing.join('・') : ''}`);
p('- PLAN.md 10.4 で「回さない」と書いた組（回していない）：KO2T の入れ替えた地図・入れ替えた地図の seed 18〜54・P2b・P3・P1 の地図・m_C の幅・型の分け方 R4・R3・R2・P2ALL・K6 を足した組。');
p('- 線：⑪k は工場 n か所のうち上位30%に max(2,⌈0.1n⌉) 以上（allk3.js・allk4.js の kpass の式のまま。今の地図の25か所では3、入れ替えた地図で n≦20 では2。PLAN.md 3.1 の「3以上」は25か所の形で、入れ替えた地図の線は PLAN に書いていない。9.1 に線3で数えた列も出す）。⑪w・H1w の4案は PLAN.md 10.2（W0＝版0.3 のまま）。セルは「⑪w の○×・H1w の○×」。壊れは同じ地図・段の比・seed・capLunch の K0 と対で、K0 で○の検査が×になったもの（⑫a は別に 7.3 の形で）。');
// 0.1 確かめ（同じになるはずの組）
p('\n## 0. 台本の確かめ（同じになるはずの組。SUMMARY4 と「版0.4 の報告」の行を除いて、出力の全文が同じか）\n');
p('| out4 の列 | 比べる相手 | 同じか |'); p('|---|---|---|');
const pair = [];
for (const sp of spans) pair.push([`P_K0_${sp}_so6`, `out3:A_K0_${sp}`]);
for (const so of seeds.slice(1)) pair.push([`P_K0_s79_so${so}`, `out3:B_K0_s79_so${so}`], [`P_K0_s214_so${so}`, `out3:F_K0_s214_so${so}`]);
for (const m of ['X1', 'X2', 'X2b', 'X3', 'X4', 'L', 'A']) for (const sp of spans) pair.push([`Q_${m}_K0_${sp}`, `out3:H_${m}_K0_${sp}`]);
for (const sp of spans) pair.push([`S_n25_${sp}`, `out3:A_KO_${sp}`]);
for (const sp of ['s79', 's214']) pair.push([`R_noK5_${sp}`, `out3:C_KO_noK5_${sp}`], [`T_n5_cap45_${sp}`, `P_KO2_${sp}_so6`], [`V_d80_${sp}`, `P_KO2_${sp}_so6`], [`T_n25_cap45_${sp}`, `S_n25_${sp}`]);
const norm = (k) => (RAW[k] || '').split('\n').filter((l) => !/^置き値の上書き/.test(l)).map((l) => { const m = l.match(/^(SUMMARY3?) (.*)$/); if (!m) return l; const o = JSON.parse(m[2]); delete o.over; return m[1] + ' ' + JSON.stringify(o); }).join('\n'); // 置き値の書き方（over の JSON の並び・capLunch の書き足し）だけは比べない
let nSame = 0, nDiff = 0, nNa = 0;
for (const [a, b] of pair) { const r = !RAW[a] || !RAW[b] ? '—（片方の出力なし）' : norm(a) === norm(b) ? '同じ' : (S[a] && S[b] && JSON.stringify(S[a]) === JSON.stringify(S[b]) ? 'SUMMARY は同じ・ほかの行が違う' : '違う'); if (r === '同じ') nSame++; else if (r.startsWith('—')) nNa++; else nDiff++; p(`| ${a} | ${b.replace('out3:', 'out3/')} | ${r} |`); }
p(`\n- 同じ ${nSame}・違う ${nDiff}・片方なし ${nNa}`);
// 1. 都合の悪いものを頭に：2.14
p('\n## 1. 段の比 2.14（差が小さい置き方）の5つの seed：「湾岸を選べばほぼ勝つ形」か（決定7・決定8 (ii)。都合の悪いものを頭に）');
table('1.1 KO2・KO2T・K0（今の地図、2.14）', ['KO2', 'KO2T', 'K0'].flatMap((g) => seeds.map((so) => `P_${g}_s214_so${so}`)));
p('\n| 組 | seed | H1w（W0） | H3w | hitW | 働き手のいちばん多い湾岸を選ぶ規則 | 湾岸ごとの上位30%に入った世界の数（12のうち） | 東雲2丁目の順位 |'); p('|---|---|---|---|---|---|---|---|');
for (const g of ['KO2', 'KO2T']) for (const so of seeds) { const k = `P_${g}_s214_so${so}`, s3 = S3[k], s4 = S4[k]; if (!s3) { p(`| ${g} | ${so} | （出力なし） |`); continue; }
  p(`| ${g} | ${so} | ${s3.wpass.H1w ? '○' : '×'} | ${s3.wpass.H3w ? '○' : '×'} | ${s3.hitW}% | ${s4.topW} ${s4.hitTopW}% | ${Object.entries(s4.perW).map(([t, n]) => t.replace('丁目', '') + ' ' + n).join('・')} | ${s4.shinRank}/${s4.nSites} |`); }
// 2. 20列
for (const g of ['KO2', 'KO2T', 'K0']) table(`2. ${g} の20列（今の地図、段の比4つ×seed 5つ）`.replace('2. ', `2.${['KO2', 'KO2T', 'K0'].indexOf(g) + 1} `), spans.flatMap((sp) => seeds.map((so) => `P_${g}_${sp}_so${so}`)));
p('\n## 2.4 1つの世界で見た数（論証 R-F6・R-F8）：世界（くじ）ごとの上位30%に入る工場・湾岸・湾岸でない工場の数の平均と、湾岸でない工場が1つ以上入った世界の数（12のうち）\n');
p('| 列 | 工場（世界の平均） | 湾岸（世界の平均） | 湾岸でない工場（世界の平均） | 湾岸でない工場が入った世界 | 平均の順位での工場の上位30% |'); p('|---|---|---|---|---|---|');
for (const g of ['KO2', 'KO2T']) for (const sp of spans) for (const so of seeds) { const k = `P_${g}_${sp}_so${so}`, s4 = S4[k]; if (!s4) { p(`| ${k} | （出力なし） |`); continue; }
  const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); const non = s4.kWorld.map((v, i) => v - s4.wWorld[i]);
  p(`| ${k} | ${avg(s4.kWorld)} | ${avg(s4.wWorld)} | ${avg(non)} | ${non.filter((v) => v > 0).length}/${non.length} | ${S[k].kojo.kTop} |`); }
p('\n## 2.5 東雲2丁目の順位と、湾岸ごとの上位30%に入った世界の数（KO2・KO2T の40列。論証 R-F16 の「暗記」を段の比ごとに）\n');
p('| 組 | 段の比 | seed | 東雲2丁目の順位（平均の利益、全候補地のうち） | 働き手のいちばん多い湾岸を選ぶ規則 | 湾岸ごとの上位30%に入った世界の数（12のうち） |'); p('|---|---|---|---|---|---|');
for (const g of ['KO2', 'KO2T']) for (const sp of spans) for (const so of seeds) { const k = `P_${g}_${sp}_so${so}`, s4 = S4[k]; if (!s4) { p(`| ${g} | ${sp} | ${so} | （出力なし） |`); continue; }
  p(`| ${g} | ${sp} | ${so} | ${s4.shinRank}/${s4.nSites} | ${s4.topW} ${s4.hitTopW}% | ${Object.entries(s4.perW).map(([t, n]) => t.replace('丁目', '') + ' ' + n).join('・')} |`); }
// 3. オーナーへの報告の材料
p('\n## 3. オーナーへの報告の材料（決定8。数だけ。分かったこと・分かっていないことの分けは設計の案 0v4.8）\n');
p('| 組 | 段の比 | 工場の上位30%（seed 6・18・30・42・54） | 最小〜最大 | ⑪k ○ の seed | 湾岸の上位/数（seed ごと） | H1w（W0）○ の seed | H3w ○ の seed | hitW（seed ごと） | 働き手のいちばん多い湾岸の当たり（seed ごと） | ⑫a のほかで壊れた検査（seed ごと） |'); p('|---|---|---|---|---|---|---|---|---|---|---|');
for (const g of ['KO2', 'KO2T']) for (const sp of spans) { const ks = seeds.map((so) => `P_${g}_${sp}_so${so}`).filter((k) => S[k]); const v = ks.map((k) => S[k].kojo.kTop);
  p(`| ${g} | ${sp} | ${v.join('・')}（${ks.length}/5） | ${v.length ? Math.min(...v) + '〜' + Math.max(...v) : '—'} | ${ks.filter((k) => S[k].kojo.kpass['⑪k']).length}/${ks.length} | ${ks.map((k) => S3[k].wTop + '/' + S3[k].wN).join('・')} | ${ks.filter((k) => S3[k].wpass.H1w).length}/${ks.length} | ${ks.filter((k) => S3[k].wpass.H3w).length}/${ks.length} | ${ks.map((k) => S3[k].hitW + '%').join('・')} | ${ks.map((k) => S4[k].hitTopW + '%').join('・')} | ${ks.map((k) => brk(k).join('・') || 'なし').join('｜')} |`); }
// 4. 1つずつ抜く
table('4. KO2 から1つずつ抜いた組（R。seed 6）', ['s79', 's214'].flatMap((sp) => [`P_KO2_${sp}_so6`, ...['noK1', 'noK2', 'noK3h', 'noK3m', 'noK5'].map((x) => `R_${x}_${sp}`)]));
p('- noK1＝K1 を抜く（K2＋K3。K5 は K1 の項に掛けるので夜の項も消える）・noK2＝K2 を抜く・noK3h＝K3 を抜き m_C 2.54・noK3m＝K3 を抜き m_C 1.93 のまま（比べ）・noK5＝K5 を抜く（＝K1＋K2＋K3）。');
// 5. n の幅
table('5. 夜勤の強さ n（S。seed 6。n 0.5 は P の KO2）', spans.flatMap((sp) => [`S_n25_${sp}`, `S_n375_${sp}`, `P_KO2_${sp}_so6`]));
// 6. n×capLunch
table('6. n × 昼夜の上限の分け方 capLunch（T・T0。seed 6）', ['s79', 's214'].flatMap((sp) => ['40', '45', '50'].flatMap((c) => [c === '45' ? `P_K0_${sp}_so6` : `T0_K0_cap${c}_${sp}`, ...['25', '375', '5'].map((n) => `T_n${n}_cap${c}_${sp}`)])));
// 7. 幅の端
table('7. c・e・s の幅の端（U。seed 6。KO2 は c 0.27・e 0.5・s 1.32）', ['s79', 's214'].flatMap((sp) => [`P_KO2_${sp}_so6`, ...['c50', 'e0', 'e1', 's100', 's159'].map((x) => `U_${x}_${sp}`)]));
// 8. R1 の線
table('8. R1 の day の線（V。seed 6。線 0.8 は資料のない置き値）', ['s79', 's214'].flatMap((sp) => ['70', '76', '80', '84'].map((d) => `V_d${d}_${sp}`)));
// 9. 入れ替えた地図
const MAPS = ['X1', 'X2', 'X2b', 'X3', 'X4', 'X5o', 'L', 'A', 'Uo'];
table('9. 入れ替えた地図（Q。P2a・seed 6。規則は決定6 でまだ選ばない）', MAPS.flatMap((m) => ['K0', 'KO2'].flatMap((g) => spans.map((sp) => `Q_${m}_${g}_${sp}`))));
p('\n### 9.1 規則ごとの KO2 の工場の上位30%と湾岸（決定6 (iv)）\n');
p('| 地図（規則） | 工場の数 | 湾岸の数 | KO2 の工場の上位30%（2.14・4.5・6.5・7.9） | ⑪k ○ の段の比（kpass、max(2,⌈0.1n⌉)） | 線3 で数えると ○ の段の比 | KO2 の湾岸の上位/数（4つ） | H1w（W0）○ | H3w ○ | 働き手のいちばん多い湾岸と当たり（4つ） | 壊れた検査（4つ） |'); p('|---|---|---|---|---|---|---|---|---|---|---|');
for (const m of [['今の地図', (sp) => `P_KO2_${sp}_so6`], ...MAPS.map((m) => [m, (sp) => `Q_${m}_KO2_${sp}`])]) { const ks = spans.map(m[1]).filter((k) => S[k]); if (!ks.length) { p(`| ${m[0]} | （出力なし） |`); continue; }
  p(`| ${m[0]} | ${S3[ks[0]].kojoN} | ${S3[ks[0]].wN} | ${ks.map((k) => S[k].kojo.kTop).join('・')} | ${ks.filter((k) => S[k].kojo.kpass['⑪k']).map(spanOf).join('・') || 'なし'} | ${ks.filter((k) => S[k].kojo.kTop >= 3 && S[k].kojo.kpass.H1 && S[k].kojo.kpass.H2 && S[k].kojo.kpass.H3).map(spanOf).join('・') || 'なし'} | ${ks.map((k) => S3[k].wTop + '/' + S3[k].wN).join('・')} | ${ks.filter((k) => S3[k].wpass.H1w).map(spanOf).join('・') || 'なし'} | ${ks.filter((k) => S3[k].wpass.H3w).map(spanOf).join('・') || 'なし'} | ${ks.map((k) => (S4[k].topW || '—') + ' ' + (S4[k].hitTopW == null ? '—' : S4[k].hitTopW + '%')).join('・')} | ${ks.map((k) => brk(k).join('・') || 'なし').join('｜')} |`); }
// 10. 選ぶ規則
p('\n## 10. 選ぶ規則（PLAN.md 7.4 を KO2・KO2T に。⑪k 形と、⑪w 形を 10.2 の4案それぞれで。結果をそのまま出す）\n');
p('| 組 | 形 | (a) 4つの段の比の seed 6 | (b) 7.9 の5 seed で○ | (c) 壊れ：seed 6 の4つ／7.9 の5 seed | 当てはめ |'); p('|---|---|---|---|---|---|');
for (const g of ['KO2', 'KO2T']) for (const form of ['⑪k', 'W0', 'W1', 'W2', 'W3']) {
  const ok = (k) => (S[k] ? (form === '⑪k' ? kN.every((n) => S[k].kojo.kpass[n]) : wj(S3[k], form)) : null);
  const a = spans.map((sp) => { const k = `P_${g}_${sp}_so6`; const o = ok(k); return o == null ? null : o && !brk(k).length; });
  const ran = seeds.filter((so) => S[`P_${g}_s79_so${so}`]); const b = ran.filter((so) => ok(`P_${g}_s79_so${so}`)).length;
  const c6 = spans.filter((sp) => brk(`P_${g}_${sp}_so6`).length).length, c79 = ran.filter((so) => brk(`P_${g}_s79_so${so}`).length).length;
  const fin = a.every((x) => x === true) && ran.length === 5 && b >= 3 && c79 < 3 ? '通る' : a.some((x) => x === true) ? '一部の段の比だけ（段の比しだい）' : a.some((x) => x == null) ? '判定なしを含む' : '通らない';
  p(`| ${g} | ${form} | ${spans.map((sp, i) => sp + (a[i] == null ? '判定なし' : a[i] ? '○' : '×')).join(' ')} | ${b}/${ran.length} | ${c6}/4・${c79}/${ran.length} | ${fin} |`); }
p('\n- (a) は ⑪k 形なら ⑪k・H1・H2・H3、⑪w 形なら ⑪w・H1w（その案）と H2w・H3w が○で、K0 と対の壊れが0。(b) は 7.9 の5つの seed のうち同じ判定が○の数（過半＝3以上）。(c) の 7.9 は壊れのあった seed の数（過半で出たら通らない）。⑫a は 7.3 の形で別に（下）。');
const S12 = seeds.filter((so) => S[`P_K0_s79_so${so}`] && S[`P_K0_s79_so${so}`].kojo.passB['⑫a']);
p(`- ⑫a（7.3）：K0 で○の 7.9 の seed ＝ {${S12.join('・')}}（${S12.length}/5）→ ${S12.length <= 2 ? '「分けられない」（報告だけ）' : '判定する：' + ['KO2', 'KO2T'].map((g) => g + ' は S のうち ' + S12.filter((so) => S[`P_${g}_s79_so${so}`] && !S[`P_${g}_s79_so${so}`].kojo.passB['⑫a']).length + ' で×').join('・')}`);
