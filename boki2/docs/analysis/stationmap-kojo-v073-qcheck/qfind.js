// qfind.js — 抜き取りの外で見つけた、問いの下書きの言い方の誤りの証拠の行を、元のファイルから並べて出す。
// 使い方：node qfind.js > qfind.md
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const readDoc = require('./qgit.js');
const L = (f, n) => (readDoc(f).split('\n')[n - 1] || '').trim();
const show = (f, n, a, b) => { const t = L(f, n); const i = t.indexOf(a); const ok = i >= 0; return `  - ${f}:${n}${ok ? '' : '（語句なし！）'}「${ok ? t.slice(i, b ? t.indexOf(b, i) + b.length : i + a.length + 40) : a}」`; };
const Q = 'DESIGN-STATIONMAP-KOJO.md';
const out = ['# qfind（問いの下書きの言い方の誤りの証拠。`node qfind.js`）'];
const sec = (h, rows) => { out.push('', `## ${h}`); rows.forEach(r => out.push(show(...r))); };
sec('E1 「差がいちばん大きい 2.14」は逆（2.14 は約2倍＝差がいちばん小さい置き方で、いまのゲームの段の表）', [
  [Q, 31, '差がいちばん大きい 2.14'],
  [Q, 52, '人通りの差が大きい置き方（7.9）'],
  ['OWNER-WORDS.md', 164, '大きい駅と小さい駅の人通りの差', '両方を測る）'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 55, '2.14（tierSpan を', '段の表）'],
  ['BIZ-RAMENCOUNT23.md', 243, '7.9 で 2.00倍・4.5 で 1.48倍・2.14 で 0.96倍'],
  [Q, 878, 'いちばん厳しい置き方でも通るかが見える'],
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 17, '2.14（人通りの差のいちばん大きい置き方）'],
]);
sec('E2 「押し出し」は ⑬ の3通りの中身ではない（⑬＝上位50の場所に開店前のライバルがいる数。押し出しは別の数）', [
  [Q, 30, 'ほかの店を押し出しすぎないかの3つの読み方'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 296, '壊れ＝同じ段の比', '⑬ の扱いだけを3通り：'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 399, '⑬ を A・H・B で数えるとき', '最小≧25）'],
  [Q, 792, '**押し出し**＝M でない5属性', 'KO2 との差。'],
]);
sec('E3 6通りの1升には、上位・黒字のほかに湾岸の数・勝ちすぎ・暗記・5つの世界の過半が入る', [
  ['analysis/stationmap-kojo-v071/lib71.js', 26, 'return { k: k >= 3, m: m >= 2, h1:', 'h2: opt.h2off'],
  ['analysis/stationmap-kojo-v072/lib72.js', 50, 'const b = SEEDS.filter', '>= 3;'],
  [Q, 30, '条件は「上から3割に2か所以上入る」「赤字にならない所が2か所以上」の2つ'],
]);
sec('E4 勝ちすぎの線は「上位の半分」でなく「工場の町18か所の半分（9か所）」', [
  [Q, 63, '工場の町が上位の半分を越えない'],
  [Q, 64, '工場の町が上位の半分を越えてもよい'],
  ['analysis/stationmap-kojo-draft/PLAN.md', 239, 'M のうち上位30%に入るのが', '9 以下）'],
  ['analysis/stationmap-kojo-v073/facts73.md', 96, '勝ちすぎの線 H1m は M の数 18 の半分 9 以下'],
]);
sec('E7 道 A の良い面「資料で数が決まる」：人通りの差は資料では決まらないと、既に調べてある', [
  [Q, 46, '資料で数が決まる所が大きい道です'],
  ['BIZ-RAMENCOUNT23.md', 12, '2つの読みは逆を向く'],
  ['BIZ-RAMENCOUNT23.md', 12, '資料では決まらない'],
]);
sec('E10 「I と組むと勝ちすぎて満たさない」：いまの地図の H と組むと、勝ちすぎで落ちる世界は 20 のうち 4〜10', [
  [Q, 57, '工場の町が勝ちすぎて条件を満たしません'],
  ['analysis/stationmap-kojo-v072/facts72.md', 37, '| H | V_A_m8_mid | 元較正 |', '9/20 |'],
  ['analysis/stationmap-kojo-v072/facts72.md', 41, '| H | V_C3_m4r07_m8k05 | 元較正 |', '6/20 |'],
  ['analysis/stationmap-kojo-v072/facts72.md', 43, '| H | V_C4_cD_k075 | 元較正 |', '4/20 |'],
]);
sec('線ぎわ：B2 の 2.14 は seed 6 でちょうど2、5つの世界のうち満たすのはちょうど3（線は3以上）。H（V_A）の 2.14 の落ちは seed 6 で1か所（線は2）', [
  ['analysis/stationmap-kojo-P6-check/margin.md', 4, '2/6:2', '2/54:3'],
  ['analysis/stationmap-kojo-P6-check/margin.md', 14, '2/6:1(⑪m×)', '2/54:3'],
  ['analysis/stationmap-kojo-P6-check/margin.md', 19, '2/6:2', '2/54:3(H2m×)'],
]);
sec('決定 版2 の中の食い違い：㊱ に「許しを得て（問いの A に入れる）」が残る（㊵ 版2 は取り下げ）', [
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 17, 'オーナーの許しを得て立てる（問いの A に入れる）'],
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 51, '**取り下げる**', '「出してよいか」を外す'],
]);
sec('決定㉟（上位で数える）と、下書きの「条件は上位と黒字の2つ」', [
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 16, '上位（上から3割）で数える'],
  ['analysis/stationmap-kojo-v072/decisions-P6.md', 48, '既定を上位にし'],
  [Q, 52, '「上から3割に入る」の代わりに「赤字にならない所が2か所以上」で数える'],
]);
sec('E12 小問（4）イ「画面の『工場』は湾岸だけになり」：湾岸は 11/25 の決定で「湾岸の物流の町」という別の種類で出る', [
  [Q, 87, '画面の「工場」は湾岸だけになり'],
  ['HANDOFF.md', 124, '②湾岸のデータは案β', '「湾岸の物流の町」'],
  ['OWNER-WORDS.md', 170, '「湾岸の町を別の種類で出す」'],
]);
console.log(out.join('\n'));
