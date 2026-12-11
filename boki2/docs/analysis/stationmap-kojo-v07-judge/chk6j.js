// 版0.7 の判定役の台本 6：0v7.15 の版0.6 訂正（K17・K19・K26・K33・K34）を out5・out6・検査役 v05 の out から自分で数える。
// 書き手の chk7-v06.js・前回の判定役の extra-checks.js は読まない（数の比べの相手としてだけ使う）。
// 使い方：node chk6j.js > chk6j.md
const fs = require('fs'); const path = require('path');
const D = path.join(__dirname, '..');
const DIRS = ['stationmap-kojo-draft/out5', 'stationmap-kojo-v05-reasoning/out', 'stationmap-kojo-draft/out6'];
const SP = ['s214', 's45', 's65', 's79']; const SO = ['6', '18', '30', '42', '54'];
const runs = {};
for (const d of DIRS) for (const f of fs.readdirSync(path.join(D, d))) {
  const m = f.match(/^(.*)_(s214|s45|s65|s79)_so(\d+)\.txt$/); if (!m) continue;
  const t = fs.readFileSync(path.join(D, d, f), 'utf8').split('\n');
  const get = (tag) => { const l = t.find((x) => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  const s5 = get('SUMMARY5'), s6 = get('SUMMARY6');
  if (!s5) continue;
  (runs[m[1]] = runs[m[1]] || {})[`${m[2]}_${m[3]}`] = { s5, act: s6 && s6.act ? s6.act : null, dir: d };
}
const P = (s) => console.log(s);
P('<!-- 判定役の台本 chk6j.js の出力 -->');
P('# chk6j：版0.6 の訂正の数え直し');
const gs = Object.keys(runs).filter((g) => g !== 'S_KO2').sort();
P(`- 組 ${gs.length}（S_KO2 を除く）。20列そろう組 ${gs.filter((g) => Object.keys(runs[g]).length === 20).length}`);
// K19：湾岸の上位30% が KO2 と違う列
for (const g of ['B_all_hi', 'F_B_all_hi', 'B_all_mid', 'F_B_all_mid']) {
  const diff = []; for (const s of SP) for (const so of SO) { const k = `${s}_${so}`; const a = runs[g][k].s5.wTop, b = runs.S_KO2[k].s5.wTop; if (a !== b) diff.push(`${k}(${b}→${a})`); }
  P(`- K19 ${g}：湾岸が S_KO2 と違う列 ${diff.length}：${diff.join(' ')}`);
}
// K17：打ち手で数えた M の上位30%
for (const g of ['C4_act_KO2', 'C4_act_m4r07', 'C4_act_m7e05', 'C4_act_m8k05']) {
  const v = []; let p5 = 0; for (const s of SP) for (const so of SO) { const r = runs[g][`${s}_${so}`]; v.push(r.act && r.act.mTopAct ? r.act.mTopAct.length : null); if (r.s5.pass5 && r.s5.pass5['⑪m']) p5++; }
  P(`- K17 ${g}：mTopAct≧2 の列 ${v.filter((x) => x >= 2).length}/20（${v.join(',')}）／pass5 の ⑪m ${p5}/20`);
}
// K26・K33・K34：暗記 (i)
function memo(g, s) {
  const r6 = runs[g][`${s}_6`].s5; const order = r6.mSites.map((x) => x.town);
  const pick = [...order].sort((a, b) => (r6.perM[b] - r6.perM[a]) || (order.indexOf(a) - order.indexOf(b))).slice(0, 2);
  const hs = ['18', '30', '42', '54'].map((so) => { const p = runs[g][`${s}_${so}`].s5.perM; return (p[pick[0]] + p[pick[1]]) / 24; });
  return { hit: Math.round((100 * hs.reduce((a, b) => a + b, 0)) / 4), pick };
}
let rows = 0, mm = 0; const full = gs.filter((g) => Object.keys(runs[g]).length === 20 && !/^C5_K(0|O2)$/.test(g)); // C5_K0・C5_KO2 は直した地図の基準なので除く
for (const g of full) for (const s of SP) { rows++; const p = memo(g, s).pick; if (p.includes('町屋1丁目') && p.includes('南千住7丁目')) mm++; }
P(`- K26 20列そろう組×段の比 ${rows}行のうち、覚える2か所が町屋1丁目と南千住7丁目 ${mm}行`);
for (const g of ['A_m8_mid', 'C1_m8_k08125', 'X_m8_k0875', 'F_A_m8_mid', 'F_C1_m8_k08125', 'F_X_m8_k0875', 'C2_m8c_k0875', 'F_C2_m8c_k0875', 'A_m8_hi', 'C3_m4r05_m7e05', 'F_C3_m4r05_m7e05', 'C3_m4r05_m7e1']) {
  if (!runs[g]) { P(`- ${g}：なし`); continue; } P(`- 暗記 ${g}：${SP.map((s) => memo(g, s).hit).join('・')}`);
}
// K68：X_Mrec の組
P(`- K68：X_Mrec の組 ${gs.filter((g) => /Mrec/.test(g)).join('・')}`);
