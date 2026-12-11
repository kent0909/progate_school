// both66.js — P6 の論証の検査役の数え。決定㉝（T と A の両方で 6/6 を主の合格に）が、
// ほかの設定（㉘ の余白の読み・㉙ の較正/固定・㉚ の地図・並べ方の選び方）でどの組を残すかを、全部の組で数える。
// 当てはめは ../stationmap-kojo-v072/lib72.js（lib71.js＋out71。alt2＝判定役 J7 の読み）をそのまま使う。
// 使い方：node both66.js > both66.md  （このフォルダで）
'use strict';
const path = require('path');
const L = require(path.join(__dirname, '..', 'stationmap-kojo-v072', 'lib72.js'));
const { pc2, full } = L;
const out = []; const p = s => out.push(s);
const sets = L.allSets().filter(full);
const isK0 = s => /(^|_)K0$/.test(s);
const form = s => (s.startsWith('F_T_') ? '直固定' : s.startsWith('T_') ? '直較正' : s.startsWith('F_') ? '元固定' : '元較正');
const base = s => s.replace(/^F_/, '').replace(/^T_/, '');
const FORMS = ['元較正', '元固定', '直較正', '直固定'];
const READ = [['書き手のまま', undefined], ['余白2 の別の読み（alt2）', { alt2: true }]];
const cand = sets.filter(s => !isK0(s));
p('# both66（P6 の論証の検査役の台本 both66.js の出力）');
p(`- 20列そろった組（形を含む）${sets.length}・K0 を除く ${cand.length}`);
p(`- 形ごとの組の数：${FORMS.map(f => `${f} ${cand.filter(s => form(s) === f).length}`).join('・')}`);
p('');
const tab = {};
for (const [rn, opt] of READ) {
  p(`## ${rn}`);
  for (const f of FORMS) {
    const ss = cand.filter(s => form(s) === f);
    const r = ss.map(s => [s, pc2(s, ['T'], ['top', 'pos'], L.MODES, opt), pc2(s, ['A'], ['top', 'pos'], L.MODES, opt)]);
    tab[rn + f] = r;
    const both = r.filter(x => x[1] === 6 && x[2] === 6).map(x => x[0]);
    const tOnly = r.filter(x => x[1] === 6 && x[2] !== 6).map(x => x[0]);
    const aOnly = r.filter(x => x[1] !== 6 && x[2] === 6).map(x => x[0]);
    const either = r.filter(x => x[1] === 6 || x[2] === 6).length;
    p(`- ${f}（${ss.length}組）：T と A の両方 6/6 ＝ ${both.length}（${both.join('・') || 'なし'}）｜T だけ 6/6 ＝ ${tOnly.length}｜A だけ 6/6 ＝ ${aOnly.length}｜どちらか 6/6 ＝ ${either}`);
    p(`  - A だけ 6/6：${aOnly.join('・') || 'なし'}`);
    p(`  - T だけ 6/6：${tOnly.join('・') || 'なし'}`);
    const near = r.filter(x => x[1] + x[2] >= 10 && !(x[1] === 6 && x[2] === 6)).map(x => `${x[0]}（${x[1]}/${x[2]}）`);
    p(`  - 両方 6/6 でないが T＋A≧10：${near.join('・') || 'なし'}`);
  }
  p('');
}
// 設定ごとに「両方 6/6」で残る組（base 名）を並べる
p('## 設定の組（読み×形）ごとの「T と A の両方で 6/6」の組（base 名）');
p('| 読み | 元較正 | 元固定 | 直較正 | 直固定 |');
p('|---|---|---|---|---|');
for (const [rn] of READ) p(`| ${rn} | ${FORMS.map(f => tab[rn + f].filter(x => x[1] === 6 && x[2] === 6).map(x => base(x[0])).join('・') || 'なし').join(' | ')} |`);
p('');
// T・A 以外の並べ方の選び方での残り（主の合格を「T だけ」「A だけ」「どちらか」にした場合）
p('## 書き手のまま・直較正で、並べ方の選び方ごとに残る組の数');
{
  const r = tab['書き手のまま直較正'];
  p(`- T 6/6：${r.filter(x => x[1] === 6).length}・A 6/6：${r.filter(x => x[2] === 6).length}・両方：${r.filter(x => x[1] === 6 && x[2] === 6).length}・どちらか：${r.filter(x => x[1] === 6 || x[2] === 6).length}`);
  p(`- T と A の合計 12 の組：${r.filter(x => x[1] + x[2] === 12).map(x => x[0]).join('・')}`);
  const hist = {}; for (const x of r) { const k = `${x[1]}/${x[2]}`; hist[k] = (hist[k] || 0) + 1; }
  p(`- T/A の分かれ：${Object.entries(hist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}→${v}`).join('・')}`);
}
// T_mJx_P の4つの形
p('');
p('## B2（mJx_P）と V_C3_m4r07_m8k05 の4つの形（書き手のまま／alt2）');
for (const b of ['mJx_P', 'V_C3_m4r07_m8k05', 'mJx_R', 'V_A_m8_mid', 'P4b']) {
  const ss = [b, 'F_' + b, 'T_' + b, 'F_T_' + b];
  p(`- ${b}：${READ.map(([rn, opt]) => rn + ' ' + ss.map(s => sets.includes(s) ? `${pc2(s, ['T'], ['top', 'pos'], L.MODES, opt)}/${pc2(s, ['A'], ['top', 'pos'], L.MODES, opt)}` : '—').join('・')).join('｜')}`);
}
console.log(out.join('\n'));
