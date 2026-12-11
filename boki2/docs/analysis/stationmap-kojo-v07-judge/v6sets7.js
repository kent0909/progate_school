// 版0.7 の判定役の台本 7：out7 の V_ の組（版0.6 の組の写し）を T・上位で当てはめ、13組と「2.14 だけで落ちる」組の数を出す。
// 使い方：node v6sets7.js > v6sets7.md
const J = require('./judge7.js');
const { R, verdict, MODES, SP, SO, four } = J;
const P = (s) => console.log(s);
const V = Object.keys(R).filter((g) => /^V_/.test(g)).sort();
P('<!-- 判定役の台本 v6sets7.js の出力 -->');
P(`# v6sets7：V_ の組 ${V.length}（F_V_ ${Object.keys(R).filter((g) => /^F_V_/.test(g)).length}・T_V_ ${Object.keys(R).filter((g) => /^T_V_/.test(g)).length}・F_T_V_ ${Object.keys(R).filter((g) => /^F_T_V_/.test(g)).length}）`);
const all3 = V.filter((g) => MODES.every((m) => verdict(g, 'T', 'top', m).pass));
P(`- 3通りのどれでも ○（T・上位・元較正）：${all3.length}：${all3.map((g) => g.slice(2)).join('・')}`);
for (const m of MODES) { const x = V.filter((g) => { const v = verdict(g, 'T', 'top', m); return !v.pass && v.ok.join() === 's45,s65,s79'; }); P(`- ${m} で 2.14 だけで落ちる：${x.length}：${x.map((g) => g.slice(2)).join('・')}`); }
// W6：m7×m8・m4×m7 の格子の落ちた理由（2.14・seed 6 の4本）
for (const g of ['V_C3_m7e1_m8k075', 'V_B_m7m8_mid', 'V_C3_m7e05_m8k05', 'V_C3_m7e1_m8k05', 'V_C3_m4r05_m7e1', 'V_B_m4m7_mid', 'V_C3_m4r07_m7e0']) {
  const s = SP.map((sp) => { const n = { k: 0, m: 0, h1: 0, h2: 0 }; for (const so of SO) { const f = four(R[g][`${sp}_${so}`], 'T', 'top'); for (const x in n) if (!f[x]) n[x]++; } return `${sp}:×の数 ⑪k${n.k} ⑪m${n.m} H1m${n.h1} H2m${n.h2}`; });
  P(`- ${g}：${s.join('　')}　判定 ${MODES.map((m) => verdict(g, 'T', 'top', m).sym).join('/')}`);
}
