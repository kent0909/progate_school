// 版0.4（直しの担当、12/4）：PLAN-after.md 10.B の足しの試し（X1：上位の線、X2：較正の動きの分け＝判定 Z3）の表。合否には使わない。
// 使い方：node extra4.js > extra4.md
const fs = require('fs'), path = require('path'); const O = __dirname;
const rd = (k) => { const f = path.join(O, k + '.txt'); if (!fs.existsSync(f)) return null; const t = fs.readFileSync(f, 'utf8'); const m = t.match(/^SUMMARY (.*)$/m); return m ? JSON.parse(m[1]) : null; };
const spans = ['s214', 's45', 's65', 's79'];
const p = (x) => console.log(x);
p('# 足しの試し（PLAN-after.md 10.B。回したあとに足した組なので、合否・選ぶ規則には使わない）\n');
p('## X1 上位の線を動かしたとき（KO2・seed 6。`thr4.txt`＝論証の検査役の thr.js の出力）\n');
p('- 確かめ：SAVE を付けて回した X1 の SUMMARY が、P の同じ列と同じか：' + spans.map((sp) => { const a = rd(`X1_KO2_${sp}`), b = rd(`P_KO2_${sp}_so6`); return `${sp} ${a && b ? (JSON.stringify(a) === JSON.stringify(b) ? '同じ' : '違う') : '—'}`; }).join('・'));
p('\n```'); p(fs.existsSync(path.join(O, 'thr4.txt')) ? fs.readFileSync(path.join(O, 'thr4.txt'), 'utf8').trim() : '（thr4.txt なし）'); p('```\n');
p('## X2 地図全体の較正の動きが、段1 の⑫a（段1 の候補地のうち上位30%に入る数）に効いた分（判定 Z3。KO2・seed 6）\n');
p('| 段の比 | K0 の P_ref | KO2 の P_ref | K0 の段1 | KO2（P_ref を K0 に留めた）の段1 | KO2 の段1 | 差のうち仕組みが直に効いた分（留めた − K0） | 差のうち P_ref の動きの分（KO2 − 留めた） | 工場の上位30%（K0・留めた・KO2） |'); p('|---|---|---|---|---|---|---|---|---|');
const t1 = (s) => (s ? +s.c12a['1'].split('/')[0] : null);
for (const sp of spans) { const a = rd(`P_K0_${sp}_so6`), z = rd(`X2_KO2_pref_${sp}`), b = rd(`P_KO2_${sp}_so6`);
  if (!a || !z || !b) { p(`| ${sp} | （出力なし） |`); continue; }
  p(`| ${sp} | ${a.Pref} | ${b.Pref} | ${a.c12a['1']} | ${z.c12a['1']}（P_ref ${z.Pref}） | ${b.c12a['1']} | ${t1(z) - t1(a)} | ${t1(b) - t1(z)} | ${a.kojo.kTop}・${z.kojo.kTop}・${b.kojo.kTop} |`); }
