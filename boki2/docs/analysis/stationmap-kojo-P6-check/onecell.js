// onecell.js — 決定㉘（書き手のまま1つ）・㉟（上位で数える）・㉝（T と A の両方）を文のとおりに重ねたときの合否。
// facts72 の「6/6」は 上位・黒字 × ⑬ の3通り（書き手のまま w・余白2 m2・⑬' p）の6升（lib71.js の MODES）。
// ここでは升を1つずつ出し、読みの組ごとに「T と A の両方で全部 ○」の組を数える。
// 使い方：node onecell.js > onecell.md
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const sets = L.allSets().filter(L.full).filter(s => !/(^|_)K0$/.test(s));
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const FORMS = ['元較正', '元固定', '直較正', '直固定'];
const out = []; const p = s => out.push(s);
const ok = (s, X, rdgs, modes, opt) => rdgs.every(r => modes.every(m => L.cell2(s, X, r, m, opt) === '○'));
const RULES = [
  ['㉘＋㉟ 文のとおり：上位×書き手のまま（1升ずつ）', ['top'], ['w'], undefined],
  ['上位・黒字×書き手のまま（2升ずつ）', ['top', 'pos'], ['w'], undefined],
  ['上位×3通り（3升ずつ）', ['top'], ['w', 'm2', 'p'], undefined],
  ['facts72 の 6/6：上位・黒字×3通り', ['top', 'pos'], ['w', 'm2', 'p'], undefined],
  ['上位×余白2（判定役の J7 の読み alt2）', ['top'], ['m2'], { alt2: true }],
  ["上位×⑬'", ['top'], ['p'], undefined],
];
p('# onecell（P6 の論証の検査役の台本 onecell.js の出力）');
p(`- K0 を除く組 ${sets.length}`);
p('');
p('| 読み（升） | 形 | T と A の両方 ○ | T だけ | A だけ | 両方の組 |');
p('|---|---|---|---|---|---|');
for (const [nm, rd, md, opt] of RULES) for (const f of FORMS) {
  const ss = sets.filter(s => form(s) === f);
  const t = ss.filter(s => ok(s, 'T', rd, md, opt)), a = ss.filter(s => ok(s, 'A', rd, md, opt));
  const both = t.filter(s => a.includes(s));
  p(`| ${nm} | ${f} | ${both.length} | ${t.length - both.length} | ${a.length - both.length} | ${both.join('・') || 'なし'} |`);
}
p('');
p('## 直較正の主な組の升（T・A × 上位・黒字 × w・m2・p。○ 以外はそのまま）');
for (const s of ['T_mJx_P', 'T_mJ1', 'T_P4b', 'T_P3a', 'T_m2r', 'T_m1r', 'T_V_A_m8_mid', 'T_V_C3_m4r07_m8k05', 'T_mJx_R']) {
  const c = X => ['top', 'pos'].map(r => ['w', 'm2', 'p'].map(m => L.cell2(s, X, r, m)).join(',')).join(' ｜ ');
  p(`- ${s}：T［上位 w,m2,p ｜ 黒字 w,m2,p］${c('T')}　A［同］${c('A')}`);
}
console.log(out.join('\n'));
