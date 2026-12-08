// 判定役 v05：「検査役の筋から採ったもの（版0.5）」42行のうち、J1〜J9 と「一部」4行（V6・Q8・Q11・R-Q5）を除いた29行から、種 20261208 で15行を選ぶ。
const rng = require('./rng.js')(+(process.argv[2] || 20261208));
const rows = ['V1', 'V2', 'V3', 'V4', 'V5', 'V7', 'V8', 'V9', 'V10', 'V11', 'V12', 'V13', 'V14', 'V15', 'V16', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q9', 'Q10', 'F13', 'F16', 'R-F12', 'R-F15', 'R-F23'];
const b = rows.slice(), r = []; while (r.length < 15) r.push(b.splice(Math.floor(rng() * b.length), 1)[0]);
console.log(`29行から15行：${r.join('・')}`);
