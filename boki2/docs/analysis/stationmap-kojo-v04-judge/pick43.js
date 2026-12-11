// 43行のうち、結論が変わる11行（J-F1〜F3・R-F1〜F7・R-F11）は全部。残り32行から無作為に15行（種 431、rng.js）
const R = require('./rng.js')(431);
const all = [...Array(13)].map((_, i) => 'J-F' + (i + 1)).concat([...Array(23)].map((_, i) => 'R-F' + (i + 1)), [...Array(7)].map((_, i) => 'R-Q' + (i + 1)));
const must = ['J-F1', 'J-F2', 'J-F3', 'R-F1', 'R-F2', 'R-F3', 'R-F4', 'R-F5', 'R-F6', 'R-F7', 'R-F11'];
const rest = all.filter(x => !must.includes(x)); const pick = [];
while (pick.length < 15) { const x = rest[Math.floor(R() * rest.length)]; if (!pick.includes(x)) pick.push(x); }
console.log('全部', all.length, '必ず', must.join(' ')); console.log('無作為15', pick.join(' '));
