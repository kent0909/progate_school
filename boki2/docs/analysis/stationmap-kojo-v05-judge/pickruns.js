// 回し直す出力を無作為に選ぶ：A から4本・B から4本（司令塔が回した3本を除く）。種 20261208
const fs = require('fs'), path = require('path'); const rng = require('./rng.js')(+(process.argv[2] || 20261208));
const D = path.join(__dirname, '../stationmap-kojo-draft/out5');
const ex = new Set(['A_m8_mid_s214_so6', 'A_m8_mid_s45_so30', 'A_m1_mid_s79_so54']);
const jobs = (f) => fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(Boolean).map((l) => l.split(' ')[0]);
const A = jobs('jobs5.txt').filter((j) => j.startsWith('A_') && !ex.has(j)), B = jobs('jobs5b.txt').filter((j) => !ex.has(j));
const pick = (a, n) => { const b = a.slice(), r = []; while (r.length < n) r.push(b.splice(Math.floor(rng() * b.length), 1)[0]); return r; };
console.log([...pick(A, 4), ...pick(B, 4)].join('\n'));
