// r2find.js — 2回目：版0.7.4 の問いの文に新しく入った誤り・偏りの証拠の行を、元のファイルから並べて出す。
// 使い方：node r2find.js > r2find.md（QREV=コミット で、そのコミットのファイルを読む）
'use strict';
const readDoc = require('./qgit.js');
const L = (f, n) => (readDoc(f).split('\n')[n - 1] || '').trim();
const show = (f, n, a) => { const t = L(f, n); const i = t.indexOf(a); return `  - ${f}:${n}${i >= 0 ? '' : '（語句なし！）'}「${i >= 0 ? a : t.slice(0, 60)}」`; };
const Q = 'DESIGN-STATIONMAP-KOJO.md';
const out = ['# r2find（版0.7.4 の問いの文の新しい誤り・偏りの証拠。`node r2find.js`）'];
const sec = (h, rows) => { out.push('', `## ${h}`); rows.forEach(r => out.push(show(...r))); };
sec('N1 「湾岸の町が3か所以上勝つ」は誤り。線 ⑪k は「工場の町（湾岸を含む25か所）のうち3か所以上」（1回目の検査書の R1 の案の誤りが入った）', [
  [Q, 31, '湾岸の町が3か所以上勝つ'],
  ['analysis/stationmap-kojo-v071/lib71.js', 23, "const k = rdg === 'top' ? x.kTop : x.kPos;"],
  ['analysis/stationmap-kojo-draft/out7/allk7.js', 416, "Ko7 = out.filter((o) => o.type === 'kojo')"],
  ['analysis/stationmap-kojo-draft/out7/allk7.js', 434, 'kTop: Ko7.filter((o) => top.has(o.id)).length'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 43, '工場の25か所のうち全候補地の利益の上位30%'],
  ['analysis/stationmap-kojo-v074/facts74.md', 2, '湾岸3か所以上'],
  ['audit/STATIONMAP-KOJO-v073-question-check.md', 109, '湾岸の町も3か所以上勝つ'],
]);
sec('N2 「工場の町18か所」（31行）と「工場の町では12か所を直して13か所はそのまま」（32行）：18 は湾岸を除く数、25 は湾岸7を含む数。説明がない', [
  [Q, 31, '工場の町18か所'],
  [Q, 32, '工場の町では12か所を直して13か所はそのまま'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 145, '7か所なら2'],
  ['analysis/stationmap-kojo-v073/facts73.md', 96, 'M の数 18'],
]);
sec('N3 小問（4）イ「画面から『工場』の種類がなくなり」：道 E では、混ざる町に入らない工場の町が残る（1回目の検査書の E12 の案の誤りが入った）', [
  [Q, 88, '画面から「工場」の種類がなくなり'],
  [Q, 45, '残りの工場の町は、20回の試しのどれでも上から3割に入りません'],
  [Q, 83, '（B・B2・D・E・H は、中身を住宅地の数に寄せます）'],
]);
sec('N4 「約2倍の置き方を数えなければ…6つ」：約2倍はいまのゲームの値で、決定 版3 ㊱ は外すと「今のゲームで通るかを見ない」とする。その帰結を書いていない', [
  [Q, 34, '約2倍の置き方を数えなければ'],
  [Q, 40, '約2倍を数えなければ両方を満たすのが6つ'],
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 72, '外すと今のゲームで通るかを見ないことになる'],
]);
sec('N5 線ぎわの欄の書き方が組で違う：B2 工夫なしの「上から3割の工場の町が1か所の試し」を書かず、H には同じ種の事実を書いた。B2・H の工夫ありの 4.5 のちょうど3回は両方とも書いていない', [
  ['analysis/stationmap-kojo-v074/facts74.md', 7, '最小 1（1回・約2倍（いまのゲーム））'],
  ['analysis/stationmap-kojo-v074/facts74.md', 8, '約2倍（いまのゲーム） 3・4.5 3'],
  ['analysis/stationmap-kojo-v074/facts74.md', 22, '約2倍（いまのゲーム） 3・4.5 3'],
  [Q, 42, '約2倍で、満たす試しがちょうど3回（線は3回）'],
  [Q, 48, '1か所以下の試しが1回'],
]);
sec('N6 小問（1）ウ「1つから5つに増えます」：5つのうち3つは道の表にない置き方。H の5つ（4の項目）とは別の顔ぶれ', [
  [Q, 60, '1つから5つに増えます'],
  ['analysis/stationmap-kojo-v073/facts73.md', 104, 'T_V_C3_m7e0_m8k05・T_V_C3_m7e1_m8k075・T_V_X_m4hi_m7hi'],
]);
sec('N7 32通り（5の項目）は「上から3割」だけの数。合否（6つ）とは物差しが違う', [
  [Q, 35, '上から3割の条件を満たしたのは'],
  ['analysis/stationmap-kojo-v074/facts74.md', 47, '工夫なし・工夫ありの両方の上位を満たす数'],
]);
sec('N8 合否は「4つの置き方の全部」で満たすこと（決定 版3 ㊱）。2の項目は「それぞれ…満たすかを見ました」で、全部要ることを書いていない', [
  [Q, 32, 'それぞれ5回の試しのうち3回以上満たすかを見ました'],
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 72, '4つの段の比 2.14・4.5・6.5・7.9 の全部'],
]);
console.log(out.join('\n'));
