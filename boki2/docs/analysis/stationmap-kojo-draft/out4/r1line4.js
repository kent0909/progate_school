// 版0.4（直しの担当、12/4。PLAN.md 10.5）：R1 の day の線を 0.70〜0.90 の 0.02 刻みで動かしたとき、湾岸に入る町の名と数（従業者の線は1万のまま）。線を選び直す提案はしない。
// 使い方：node r1line4.js > r1line4.md
global.window = global; const path = require('path'); require(path.join(__dirname, '../../../../js/data/tokyo23.js'));
const T = SIMDATA.tokyo23, KD = require('../kojodata3.js'), M = KD.load(T);
const P = (x) => console.log(x);
P('# R1 の day の線（r1line4.js。従業者の線は1万のまま。0.8 は資料のない置き値）\n');
P('| day の線 | 湾岸の数 | 湾岸に入る町（day） | 0.8 と比べて入る／出る |'); P('|---|---|---|---|');
const base = KD.typeSets(T, M, { dayCut: 0.8 }).R1;
for (let i = 0; i <= 10; i++) { const d = +(0.70 + 0.02 * i).toFixed(2); const s = KD.typeSets(T, M, { dayCut: d }).R1;
  const towns = T.sites.filter((q) => s.has(q.id)).map((q) => `${q.town}（${q.day ?? 'null'}）`);
  const inn = T.sites.filter((q) => s.has(q.id) && !base.has(q.id)).map((q) => q.town), outt = T.sites.filter((q) => base.has(q.id) && !s.has(q.id)).map((q) => q.town);
  P(`| ${d.toFixed(2)} | ${s.size} | ${towns.join('・')} | ${inn.length ? '入る ' + inn.join('・') : ''}${inn.length && outt.length ? '／' : ''}${outt.length ? '出る ' + outt.join('・') : ''}${!inn.length && !outt.length ? '同じ' : ''} |`); }
P('\n- 工場の候補地で day が 0.6 以上か null の所（従業者）：' + T.sites.filter((q) => q.type === 'kojo' && (q.day == null || q.day >= 0.6)).sort((a, b) => (b.day ?? 2) - (a.day ?? 2)).map((q) => `${q.town} ${q.day ?? 'null'}（${M[q.id] ? M[q.id].W : '—'}）`).join('・'));
